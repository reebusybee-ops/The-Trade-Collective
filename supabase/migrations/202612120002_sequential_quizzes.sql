-- The Trade Collective: sequential lesson unlocks and server-graded quizzes
-- Run once in Supabase SQL Editor after the initial schema migration.

alter table public.lessons
  add column if not exists video_script text,
  add column if not exists video_url text,
  add column if not exists visual_type text not null default 'candles',
  add column if not exists visual_caption text;

create table if not exists public.lesson_quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons(id) on delete cascade,
  title text not null,
  pass_percentage integer not null default 80 check (pass_percentage between 1 and 100),
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.lesson_quizzes(id) on delete cascade,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A','B','C','D')),
  explanation text,
  sort_order integer not null default 1 check (sort_order > 0),
  created_at timestamptz not null default now()
);

create index if not exists lesson_quiz_questions_order
  on public.lesson_quiz_questions(quiz_id, sort_order);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  passed boolean not null default false,
  latest_score integer not null default 0 check (latest_score between 0 and 100),
  best_score integer not null default 0 check (best_score between 0 and 100),
  attempts integer not null default 0 check (attempts >= 0),
  passed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_quizzes enable row level security;
alter table public.lesson_quiz_questions enable row level security;
alter table public.lesson_progress enable row level security;

drop policy if exists lesson_quizzes_admin_manage on public.lesson_quizzes;
create policy lesson_quizzes_admin_manage on public.lesson_quizzes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists lesson_quizzes_member_read_metadata on public.lesson_quizzes;
create policy lesson_quizzes_member_read_metadata on public.lesson_quizzes
  for select to authenticated
  using (
    exists (
      select 1 from public.lessons l
      join public.profiles p on p.id = auth.uid()
      where l.id = lesson_id and l.is_published = true
        and p.membership_status = 'approved'
    )
  );

drop policy if exists lesson_quiz_questions_admin_manage on public.lesson_quiz_questions;
create policy lesson_quiz_questions_admin_manage on public.lesson_quiz_questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists lesson_progress_read_self_or_admin on public.lesson_progress;
create policy lesson_progress_read_self_or_admin on public.lesson_progress
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- A member may access the first published lesson and any later lesson only after
-- every earlier published lesson has been passed.
create or replace function public.can_access_lesson(p_user_id uuid, p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    (p_user_id = auth.uid() or public.is_admin())
    and exists (
      select 1 from public.profiles p
      where p.id = p_user_id and p.membership_status = 'approved'
    )
    and exists (
      select 1
      from public.lessons target
      where target.id = p_lesson_id
        and target.is_published = true
        and not exists (
          select 1
          from public.lessons earlier
          where earlier.is_published = true
            and (earlier.module_name, earlier.lesson_number, earlier.created_at, earlier.id)
              < (target.module_name, target.lesson_number, target.created_at, target.id)
            and not exists (
              select 1 from public.lesson_progress progress
              where progress.user_id = p_user_id
                and progress.lesson_id = earlier.id
                and progress.passed = true
            )
        )
    );
$$;

-- Safe curriculum overview: chapter titles and quiz readiness only; never lesson notes or answer keys.
create or replace function public.get_member_curriculum()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and membership_status = 'approved'
  ) then
    raise exception 'Verified membership is required.';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'title', l.title,
      'summary', l.summary,
      'module_name', l.module_name,
      'lesson_number', l.lesson_number,
      'is_published', l.is_published,
      'is_unlocked', public.can_access_lesson(auth.uid(), l.id),
      'passed', coalesce(progress.passed, false),
      'best_score', coalesce(progress.best_score, 0),
      'attempts', coalesce(progress.attempts, 0),
      'quiz_title', quiz.title,
      'pass_percentage', quiz.pass_percentage,
      'quiz_is_published', coalesce(quiz.is_published, false),
      'question_count', coalesce(question_counts.question_count, 0)
    )
    order by l.module_name, l.lesson_number, l.created_at, l.id
  ), '[]'::jsonb)
  into v_result
  from public.lessons l
  left join public.lesson_quizzes quiz on quiz.lesson_id = l.id
  left join public.lesson_progress progress
    on progress.lesson_id = l.id and progress.user_id = auth.uid()
  left join lateral (
    select count(*)::integer as question_count
    from public.lesson_quiz_questions q
    where q.quiz_id = quiz.id
  ) question_counts on true
  where l.is_published = true;

  return v_result;
end;
$$;

-- Fetch lesson notes only when the learner has reached that lesson.
create or replace function public.get_lesson_content(p_lesson_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.can_access_lesson(auth.uid(), p_lesson_id) then
    raise exception 'This lesson is locked. Pass the previous lesson quiz first.';
  end if;

  select jsonb_build_object(
    'id', id, 'title', title, 'summary', summary, 'content_md', content_md,
    'video_script', video_script, 'video_url', video_url,
    'visual_type', visual_type, 'visual_caption', visual_caption
  ) into v_result
  from public.lessons
  where id = p_lesson_id and is_published = true;

  return v_result;
end;
$$;

-- Quiz questions are returned without correct answers or explanations.
create or replace function public.get_lesson_quiz(p_lesson_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_quiz public.lesson_quizzes%rowtype;
  v_questions jsonb;
begin
  if not public.can_access_lesson(auth.uid(), p_lesson_id) then
    raise exception 'This lesson is locked. Pass the previous lesson quiz first.';
  end if;

  select * into v_quiz
  from public.lesson_quizzes
  where lesson_id = p_lesson_id and is_published = true;

  if not found then
    raise exception 'The quiz for this lesson is not available yet.';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', q.id,
      'question', q.question_text,
      'options', jsonb_build_array(
        jsonb_build_object('value','A','label',q.option_a),
        jsonb_build_object('value','B','label',q.option_b),
        jsonb_build_object('value','C','label',q.option_c),
        jsonb_build_object('value','D','label',q.option_d)
      )
    ) order by q.sort_order, q.created_at
  ), '[]'::jsonb)
  into v_questions
  from public.lesson_quiz_questions q
  where q.quiz_id = v_quiz.id;

  if jsonb_array_length(v_questions) = 0 then
    raise exception 'This quiz does not have any questions yet.';
  end if;

  return jsonb_build_object(
    'quiz_id', v_quiz.id,
    'title', v_quiz.title,
    'pass_percentage', v_quiz.pass_percentage,
    'questions', v_questions
  );
end;
$$;

-- Grade submissions inside Postgres so the browser never receives the answer key.
create or replace function public.submit_lesson_quiz(p_lesson_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quiz public.lesson_quizzes%rowtype;
  v_total integer;
  v_answer_rows integer;
  v_distinct_questions integer;
  v_correct integer;
  v_score integer;
  v_passed boolean;
  v_review jsonb;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in.';
  end if;

  if not public.can_access_lesson(auth.uid(), p_lesson_id) then
    raise exception 'This lesson is locked. Pass the previous lesson quiz first.';
  end if;

  if jsonb_typeof(p_answers) <> 'array' then
    raise exception 'Answers must be submitted as a list.';
  end if;

  select * into v_quiz
  from public.lesson_quizzes
  where lesson_id = p_lesson_id and is_published = true;

  if not found then
    raise exception 'The quiz for this lesson is not available yet.';
  end if;

  select count(*)::integer into v_total
  from public.lesson_quiz_questions
  where quiz_id = v_quiz.id;

  if v_total = 0 or jsonb_array_length(p_answers) <> v_total then
    raise exception 'Please answer every question before submitting.';
  end if;

  select count(*)::integer,
         count(distinct q.id)::integer,
         count(*) filter (where q.correct_option = upper(a.item ->> 'answer'))::integer
    into v_answer_rows, v_distinct_questions, v_correct
  from public.lesson_quiz_questions q
  join lateral jsonb_array_elements(p_answers) as a(item)
    on a.item ->> 'question_id' = q.id::text
  where q.quiz_id = v_quiz.id;

  if v_answer_rows <> v_total or v_distinct_questions <> v_total then
    raise exception 'Your answer list is invalid. Please reload the quiz and try again.';
  end if;

  v_score := round((v_correct::numeric / v_total::numeric) * 100)::integer;
  v_passed := v_score >= v_quiz.pass_percentage;
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'question_id', q.id,
      'question', q.question_text,
      'chosen_option', upper(a.item ->> 'answer'),
      'correct_option', q.correct_option,
      'is_correct', q.correct_option = upper(a.item ->> 'answer'),
      'explanation', coalesce(q.explanation, 'Review the lesson notes and compare the correct option with the question criteria.')
    ) order by q.sort_order, q.created_at
  ), '[]'::jsonb)
  into v_review
  from public.lesson_quiz_questions q
  join lateral jsonb_array_elements(p_answers) as a(item)
    on a.item ->> 'question_id' = q.id::text
  where q.quiz_id = v_quiz.id;


  insert into public.lesson_progress (
    user_id, lesson_id, passed, latest_score, best_score, attempts, passed_at, updated_at
  ) values (
    auth.uid(), p_lesson_id, v_passed, v_score, v_score,
    1, case when v_passed then now() else null end, now()
  )
  on conflict (user_id, lesson_id) do update set
    passed = public.lesson_progress.passed or excluded.passed,
    latest_score = excluded.latest_score,
    best_score = greatest(public.lesson_progress.best_score, excluded.best_score),
    attempts = public.lesson_progress.attempts + 1,
    passed_at = coalesce(public.lesson_progress.passed_at, excluded.passed_at),
    updated_at = now();

  return jsonb_build_object(
    'score', v_score,
    'correct_count', v_correct,
    'total_questions', v_total,
    'pass_percentage', v_quiz.pass_percentage,
    'passed', v_passed,
    'review', coalesce(v_review, '[]'::jsonb)
  );
end;
$$;

-- Students cannot directly read lesson content or answer keys for locked material.
drop policy if exists lessons_read_published_for_verified_members on public.lessons;
create policy lessons_read_published_for_verified_members on public.lessons
  for select to authenticated
  using (
    public.is_admin()
    or (is_published = true and public.can_access_lesson(auth.uid(), id))
  );

grant select, insert, update, delete on public.lesson_quizzes to authenticated;
grant select, insert, update, delete on public.lesson_quiz_questions to authenticated;
grant select on public.lesson_progress to authenticated;

revoke all on function public.can_access_lesson(uuid, uuid) from public;
revoke all on function public.get_member_curriculum() from public;
revoke all on function public.get_lesson_content(uuid) from public;
revoke all on function public.get_lesson_quiz(uuid) from public;
revoke all on function public.submit_lesson_quiz(uuid, jsonb) from public;
grant execute on function public.can_access_lesson(uuid, uuid) to authenticated;
grant execute on function public.get_member_curriculum() to authenticated;
grant execute on function public.get_lesson_content(uuid) to authenticated;
grant execute on function public.get_lesson_quiz(uuid) to authenticated;
grant execute on function public.submit_lesson_quiz(uuid, jsonb) to authenticated;

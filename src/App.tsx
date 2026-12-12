import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, Clock3, GraduationCap, LockKeyhole, LogOut, ShieldCheck, Users, XCircle } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { CURRICULUM_SECTIONS, moduleNameFor } from "./data/curriculum";
import { buildLearningPack } from "./data/learningPack";
import { LessonIllustration, NarratedLesson } from "./components/LessonMedia";

type Profile = { id: string; email: string; display_name: string | null; role: "student" | "admin"; membership_status: "not_submitted" | "pending" | "approved" | "rejected" };
type AccessRequest = { id: string; user_id: string; vt_uid: string; status: "pending" | "approved" | "rejected"; admin_note: string | null; created_at: string; reviewed_at: string | null };
type Lesson = {
  id: string; title: string; summary: string | null; module_name: string;
  lesson_number: number; content_md: string | null; is_published: boolean;
  is_unlocked?: boolean; passed?: boolean; best_score?: number; attempts?: number;
  quiz_title?: string | null; pass_percentage?: number | null;
  quiz_is_published?: boolean; question_count?: number;
  video_script?: string | null; video_url?: string | null;
  visual_type?: string; visual_caption?: string | null;
};
type LessonQuiz = { id: string; lesson_id: string; title: string; pass_percentage: number; is_published: boolean };
type QuizQuestionRow = {
  id: string; quiz_id: string; question_text: string; option_a: string; option_b: string;
  option_c: string; option_d: string; correct_option: "A" | "B" | "C" | "D";
  explanation: string | null; sort_order: number;
};
type StudentQuizQuestion = { id: string; question: string; options: { value: string; label: string }[] };
type StudentQuizData = { quiz_id: string; title: string; pass_percentage: number; questions: StudentQuizQuestion[] };
type QuizResult = { score: number; correct_count: number; total_questions: number; pass_percentage: number; passed: boolean; review?: Array<{ question_id: string; question: string; chosen_option: string; correct_option: string; is_correct: boolean; explanation: string }> };
type LessonMaterial = { content_md?: string | null; video_script?: string | null; video_url?: string | null; visual_type?: string; visual_caption?: string | null };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [latestRequest, setLatestRequest] = useState<AccessRequest | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<LessonQuiz[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [uid, setUid] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonModule, setLessonModule] = useState("Session 1");
  const [lessonNumber, setLessonNumber] = useState("1");
  const [lessonContent, setLessonContent] = useState("");
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editingLessonTitle, setEditingLessonTitle] = useState("");

  const loadData = useCallback(async (current: User) => {
    if (!supabase) return;
    const { data: p, error: pError } = await supabase.from("profiles").select("*").eq("id", current.id).maybeSingle();
    if (pError) { setError(pError.message); return; }
    if (!p) { setProfile(null); return; }
    const prof = p as Profile;
    setProfile(prof);
    const { data: own } = await supabase.from("access_requests").select("*").eq("user_id", current.id).order("created_at", { ascending: false }).limit(1);
    setLatestRequest((own?.[0] as AccessRequest | undefined) ?? null);
    if (prof.role === "admin") {
      const [{ data: all }, { data: library }, { data: quizRows, error: quizError }, { data: questionRows, error: questionError }] = await Promise.all([
        supabase.from("access_requests").select("*").order("created_at", { ascending: false }),
        supabase.from("lessons").select("*").order("module_name").order("lesson_number"),
        supabase.from("lesson_quizzes").select("*"),
        supabase.from("lesson_quiz_questions").select("*").order("sort_order")
      ]);
      setRequests((all as AccessRequest[] | null) ?? []);
      setLessons((library as Lesson[] | null) ?? []);
      setQuizzes((quizRows as LessonQuiz[] | null) ?? []);
      setQuizQuestions((questionRows as QuizQuestionRow[] | null) ?? []);
      if (quizError || questionError) setError("Please run the new sequential-quizzes SQL migration in Supabase before managing lesson quizzes.");
    } else if (prof.membership_status === "approved") {
      const { data: catalog, error: catalogError } = await supabase.rpc("get_member_curriculum");
      if (catalogError) setError(catalogError.message);
      setLessons(((catalog as Lesson[] | null) ?? []).map((item) => ({ ...item, content_md: null, is_published: true })));
      setQuizzes([]);
      setQuizQuestions([]);
    } else {
      setLessons([]);
      setQuizzes([]);
      setQuizQuestions([]);
    }
  }, []);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let live = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!live) return;
      const current = data.session?.user ?? null;
      setUser(current);
      if (current) await loadData(current);
      if (live) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null;
      setUser(current);
      if (!current) {
        setProfile(null); setRequests([]); setLatestRequest(null); setLessons([]); setQuizzes([]); setQuizQuestions([]);
        setLoading(false);
      } else {
        window.setTimeout(() => { void loadData(current); }, 0);
      }
    });
    return () => { live = false; listener.subscription.unsubscribe(); };
  }, [loadData]);

  const refresh = async () => { if (!user) return; setBusy(true); await loadData(user); setBusy(false); };
  const authenticate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(""); setNotice("");
    if (mode === "signup") {
      const { data, error: e1 } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() } } });
      if (e1) setError(e1.message);
      else if (!data.session) setNotice("Account created. Check your inbox to confirm your email, then sign in.");
      else setNotice("Account created. You can now submit your referral UID.");
    } else {
      const { error: e1 } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (e1) setError(e1.message);
    }
    setBusy(false);
  };
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); };
  const submitUid = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setBusy(true); setError(""); setNotice("");
    const { error: e1 } = await supabase.from("access_requests").insert({ user_id: user.id, vt_uid: uid.trim(), status: "pending" });
    if (e1) setError(e1.message.includes("one_pending_access_request_per_user") ? "You already have a pending request. Please wait for its review." : e1.message);
    else { setNotice("UID submitted. Our team will manually verify your referral attribution."); setUid(""); await loadData(user); }
    setBusy(false);
  };
  const review = async (item: AccessRequest, status: "approved" | "rejected") => {
    if (!supabase || !user) return;
    setBusy(true); setError("");
    const { error: e1 } = await supabase.from("access_requests").update({ status, admin_note: adminNote.trim() || null, reviewed_by: user.id, reviewed_at: new Date().toISOString() }).eq("id", item.id);
    if (e1) setError(e1.message);
    else { setNotice("Request " + status + "."); setAdminNote(""); await loadData(user); }
    setBusy(false);
  };
  const saveLesson = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const n = Number(lessonNumber);
    if (!Number.isInteger(n) || n < 1) { setError("Lesson number must be a positive whole number."); return; }
    setBusy(true); setError("");
    const { error: e1 } = await supabase.from("lessons").insert({ title: lessonTitle.trim(), summary: lessonSummary.trim() || null, module_name: lessonModule.trim(), lesson_number: n, content_md: lessonContent.trim() || null, is_published: false, created_by: user.id });
    if (e1) setError(e1.message);
    else { setNotice("Lesson saved as an unpublished draft."); setLessonTitle(""); setLessonSummary(""); setLessonContent(""); await loadData(user); }
    setBusy(false);
  };
  const importCurriculum = async () => {
    if (!supabase || !user) return;
    const existing = new Set(lessons.map((item) => `${item.module_name}::${item.lesson_number}`));
    const rows = CURRICULUM_SECTIONS.flatMap((section) =>
      section.chapters.map((chapter, index) => ({
        title: chapter.title,
        summary: null,
        module_name: moduleNameFor(section),
        lesson_number: index + 1,
        content_md: null,
        is_published: false,
        created_by: user.id
      }))
    ).filter((item) => !existing.has(`${item.module_name}::${item.lesson_number}`));

    if (rows.length === 0) {
      setNotice("The eight-section curriculum is already in your library.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    const { error: e1 } = await supabase.from("lessons").insert(rows);
    if (e1) setError(e1.message);
    else {
      setNotice(`Imported ${rows.length} chapter titles as unpublished drafts. You can now rename any title and add lesson notes before publishing.`);
      await loadData(user);
    }
    setBusy(false);
  };
  const importCompleteLearningPack = async () => {
    if (!supabase || !user) return;
    const packs = buildLearningPack();
    setBusy(true); setError(""); setNotice("");
    try {
      const existingByKey = new Map(lessons.map((lesson) => [`${lesson.module_name}::${lesson.lesson_number}`, lesson]));
      const newLessons = packs.filter((pack) => !existingByKey.has(`${pack.module_name}::${pack.lesson_number}`));
      if (newLessons.length) {
        const { error: insertError } = await supabase.from("lessons").insert(newLessons.map((pack) => ({
          title: pack.title, summary: pack.summary, module_name: pack.module_name,
          lesson_number: pack.lesson_number, content_md: pack.content_md,
          video_script: pack.video_script, visual_type: pack.visual_type,
          visual_caption: pack.visual_caption, is_published: false, created_by: user.id
        })));
        if (insertError) throw insertError;
      }
      const updates = packs.flatMap((pack) => {
        const old = existingByKey.get(`${pack.module_name}::${pack.lesson_number}`);
        if (!old) return [];
        const patch: Record<string, unknown> = {};
        if (!old.content_md) patch.content_md = pack.content_md;
        if (!old.summary) patch.summary = pack.summary;
        if (!old.video_script) patch.video_script = pack.video_script;
        if (!old.visual_type) patch.visual_type = pack.visual_type;
        if (!old.visual_caption) patch.visual_caption = pack.visual_caption;
        return Object.keys(patch).length ? [{ id: old.id, patch }] : [];
      });
      for (let i = 0; i < updates.length; i += 10) {
        const batch = updates.slice(i, i + 10);
        const results = await Promise.all(batch.map((row) => supabase!.from("lessons").update(row.patch).eq("id", row.id)));
        const failed = results.find((result) => result.error);
        if (failed?.error) throw failed.error;
      }

      const { data: lessonRows, error: lessonError } = await supabase.from("lessons").select("id,module_name,lesson_number");
      if (lessonError) throw lessonError;
      const lessonIdByKey = new Map((lessonRows ?? []).map((row) => [`${row.module_name}::${row.lesson_number}`, row.id as string]));
      const { data: existingQuizRows, error: existingQuizError } = await supabase.from("lesson_quizzes").select("id,lesson_id");
      if (existingQuizError) throw existingQuizError;
      const quizIdByLesson = new Map((existingQuizRows ?? []).map((row) => [row.lesson_id as string, row.id as string]));
      const newQuizRows = packs.flatMap((pack) => {
        const lessonId = lessonIdByKey.get(`${pack.module_name}::${pack.lesson_number}`);
        return lessonId && !quizIdByLesson.has(lessonId) ? [{
          lesson_id: lessonId, title: `${pack.title} Quiz`, pass_percentage: 80,
          is_published: false, created_by: user.id
        }] : [];
      });
      if (newQuizRows.length) {
        const { error: quizInsertError } = await supabase.from("lesson_quizzes").insert(newQuizRows);
        if (quizInsertError) throw quizInsertError;
      }
      const { data: allQuizzes, error: allQuizError } = await supabase.from("lesson_quizzes").select("id,lesson_id");
      if (allQuizError) throw allQuizError;
      const quizIdByLessonUpdated = new Map((allQuizzes ?? []).map((row) => [row.lesson_id as string, row.id as string]));
      const { data: existingQuestionRows, error: questionError } = await supabase.from("lesson_quiz_questions").select("quiz_id,sort_order");
      if (questionError) throw questionError;
      const questionCounts = new Map<string, { count: number; maxOrder: number }>();
      for (const row of existingQuestionRows ?? []) {
        const current = questionCounts.get(row.quiz_id) ?? { count: 0, maxOrder: 0 };
        questionCounts.set(row.quiz_id, { count: current.count + 1, maxOrder: Math.max(current.maxOrder, row.sort_order ?? 0) });
      }
      const seedQuestions = packs.flatMap((pack) => {
        const lessonId = lessonIdByKey.get(`${pack.module_name}::${pack.lesson_number}`);
        const quizId = lessonId ? quizIdByLessonUpdated.get(lessonId) : undefined;
        const existing = quizId ? questionCounts.get(quizId) ?? { count: 0, maxOrder: 0 } : { count: 5, maxOrder: 0 };
        const missing = Math.max(0, 5 - existing.count);
        return quizId && missing
          ? pack.questions.slice(existing.count, existing.count + missing).map((question, index) => ({
              ...question, quiz_id: quizId, sort_order: existing.maxOrder + index + 1
            }))
          : [];
      });
      for (let i = 0; i < seedQuestions.length; i += 100) {
        const { error: questionsInsertError } = await supabase.from("lesson_quiz_questions").insert(seedQuestions.slice(i, i + 100));
        if (questionsInsertError) throw questionsInsertError;
      }
      await loadData(user);
      setNotice(`Learning pack imported: ${packs.length} chapter lessons, teaching notes, chart diagrams, narrated scripts and five draft quiz questions per chapter. Lessons and quizzes remain unpublished until you review and publish them.`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "The learning pack could not be imported. Check that the latest Supabase quiz migration has been run.");
    }
    setBusy(false);
  };

  const publishCompleteCurriculum = async () => {
    if (!supabase || !user) return;
    const confirmed = window.confirm("Publish all 112 curriculum lessons and their quizzes? Members will still unlock only one lesson at a time after passing each quiz.");
    if (!confirmed) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const packs = buildLearningPack();
      const { data: lessonRows, error: lessonError } = await supabase.from("lessons").select("id,module_name,lesson_number");
      if (lessonError) throw lessonError;
      const lessonIdByKey = new Map((lessonRows ?? []).map((row) => [`${row.module_name}::${row.lesson_number}`, row.id as string]));
      const { data: quizRows, error: quizError } = await supabase.from("lesson_quizzes").select("id,lesson_id");
      if (quizError) throw quizError;
      const quizIdByLesson = new Map((quizRows ?? []).map((row) => [row.lesson_id as string, row.id as string]));
      const lessonIds = packs.map((pack) => lessonIdByKey.get(`${pack.module_name}::${pack.lesson_number}`)).filter((id): id is string => Boolean(id));
      const quizIds = lessonIds.map((id) => quizIdByLesson.get(id)).filter((id): id is string => Boolean(id));
      if (lessonIds.length !== packs.length || quizIds.length !== packs.length) {
        throw new Error("Some course chapters or quizzes are missing. Import the complete learning pack first.");
      }
      const { data: questionRows, error: questionsError } = await supabase.from("lesson_quiz_questions").select("quiz_id");
      if (questionsError) throw questionsError;
      const questionCounts = new Map<string, number>();
      for (const row of questionRows ?? []) questionCounts.set(row.quiz_id, (questionCounts.get(row.quiz_id) ?? 0) + 1);
      const incomplete = quizIds.filter((id) => (questionCounts.get(id) ?? 0) < 5);
      if (incomplete.length) throw new Error(`${incomplete.length} chapter quizzes have fewer than five questions. Complete those quizzes before publishing the full curriculum.`);
      const { error: quizPublishError } = await supabase.from("lesson_quizzes").update({ is_published: true }).in("id", quizIds);
      if (quizPublishError) throw quizPublishError;
      const { error: lessonPublishError } = await supabase.from("lessons").update({ is_published: true }).in("id", lessonIds);
      if (lessonPublishError) throw lessonPublishError;
      await loadData(user);
      setNotice("The complete 112-chapter curriculum and all of its quizzes are published. Members still progress sequentially by passing each quiz.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to publish the full curriculum.");
    }
    setBusy(false);
  };

  const saveLessonTitle = async (item: Lesson) => {
    if (!supabase || !user) return;
    const title = editingLessonTitle.trim();
    if (!title) { setError("Lesson title cannot be empty."); return; }
    setBusy(true); setError(""); setNotice("");
    const { error: e1 } = await supabase.from("lessons").update({ title }).eq("id", item.id);
    if (e1) setError(e1.message);
    else {
      setNotice("Lesson title updated.");
      setEditingLessonId(null); setEditingLessonTitle("");
      await loadData(user);
    }
    setBusy(false);
  };
  const togglePublish = async (item: Lesson) => {
    if (!supabase || !user) return;
    setBusy(true);
    const { error: e1 } = await supabase.from("lessons").update({ is_published: !item.is_published }).eq("id", item.id);
    if (e1) setError(e1.message); else await loadData(user);
    setBusy(false);
  };

  if (!isSupabaseConfigured) return <SetupScreen />;
  if (loading) return <div className="loading"><span className="logo-mark">TC</span><p>Opening your trading floor…</p></div>;
  if (!user) return <AuthScreen mode={mode} setMode={setMode} name={name} setName={setName} email={email} setEmail={setEmail} password={password} setPassword={setPassword} busy={busy} error={error} notice={notice} submit={authenticate} />;
  if (!profile) return <div className="loading"><span className="logo-mark">TC</span><h2>Preparing your member profile</h2><p>Refresh after the account profile has initialized.</p><button className="button primary" onClick={() => void refresh()}>Refresh profile</button><button className="button quiet" onClick={() => void signOut()}>Sign out</button></div>;

  const pending = requests.filter((r) => r.status === "pending").length;
  const existingCurriculumKeys = new Set(lessons.map((item) => `${item.module_name}::${item.lesson_number}`));
  const missingCurriculumCount = CURRICULUM_SECTIONS.reduce((total, section) =>
    total + section.chapters.filter((_, index) => !existingCurriculumKeys.has(`${moduleNameFor(section)}::${index + 1}`)).length, 0);
  return <div className="app-shell">
    <header className="topbar"><a className="wordmark" href="#"><span className="logo-mark small">TC</span><span><b>THE TRADE</b><small>COLLECTIVE</small></span></a><div className="topbar-user"><span>{profile.display_name || user.email}</span>{profile.role === "admin" && <span className="admin-chip"><ShieldCheck size={13}/> ADMIN</span>}<button className="icon-button" onClick={() => void signOut()} aria-label="Sign out"><LogOut size={17}/></button></div></header>
    <main className="container">
      {(error || notice) && <div className={"alert " + (error ? "danger" : "success")}><span>{error || notice}</span><button onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss"><XCircle size={16}/></button></div>}
      {profile.role === "admin" ? <section>
        <div className="intro admin-intro"><div><span className="eyebrow">CONTROL ROOM / ADMINISTRATOR</span><h1>Member <em>oversight.</em></h1><p>Verify referral submissions and manage the learning library.</p></div><span className="hero-icon"><ShieldCheck size={27}/></span></div>
        <div className="stats">
          <Stat label="TOTAL REQUESTS" value={requests.length}/><Stat label="AWAITING REVIEW" value={pending}/><Stat label="LESSONS" value={lessons.length}/>
        </div>
        <div className="section-title"><div><span className="eyebrow">ACCESS MANAGEMENT</span><h2>Referral verification</h2></div><span className="count">{pending} PENDING</span></div>
        <div className="surface">
          {requests.length === 0 ? <p className="empty">No referral requests yet.</p> : requests.map((r) => <div className="request" key={r.id}>
            <div className="request-icon"><Users size={18}/></div><div className="request-details"><b>VT UID: {r.vt_uid}</b><small>Member ID: {r.user_id} · Submitted {new Date(r.created_at).toLocaleString()}</small><span className={"state " + r.status}>{r.status.toUpperCase()}</span>{r.admin_note && <small>Admin note: {r.admin_note}</small>}</div>
            {r.status === "pending" && <div className="review-actions"><input aria-label="Admin review note" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Optional note"/><button className="button approve" disabled={busy} onClick={() => void review(r, "approved")}><CheckCircle2 size={15}/> Approve</button><button className="button reject" disabled={busy} onClick={() => void review(r, "rejected")}><XCircle size={15}/> Reject</button></div>}
          </div>)}
        </div>
        <div className="section-title"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h2>Build the learning library</h2></div><div className="library-import-actions"><button type="button" className="button approve" disabled={busy || lessons.length === 0} onClick={() => void publishCompleteCurriculum()}>Publish complete curriculum</button><button type="button" className="button quiet" disabled={busy || missingCurriculumCount === 0} onClick={() => void importCurriculum()}>{busy ? "Working…" : `Import ${missingCurriculumCount} titles`}</button><button type="button" className="button primary" disabled={busy} onClick={() => void importCompleteLearningPack()}>{busy ? "Importing pack…" : "Import complete learning pack"} <ArrowRight size={15}/></button></div></div>
        <p className="muted curriculum-note">The complete pack adds full chapter notes, hypothetical XAUUSD examples, teaching diagrams, browser-narration scripts and five draft quiz questions per chapter. It fills missing lesson content without replacing existing notes. Review lessons and quizzes before publishing.</p>
        <div className="section-title"><div><span className="eyebrow">CUSTOM CONTENT</span><h2>Add an individual lesson</h2></div></div>
        <form className="surface lesson-form" onSubmit={saveLesson}>
          <label>Lesson title<input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} required placeholder="e.g. Understanding Market Structure"/></label>
          <div className="form-row"><label>Module<input value={lessonModule} onChange={(e) => setLessonModule(e.target.value)} required/></label><label>Lesson number<input type="number" min="1" value={lessonNumber} onChange={(e) => setLessonNumber(e.target.value)} required/></label></div>
          <label>Short description<input value={lessonSummary} onChange={(e) => setLessonSummary(e.target.value)} placeholder="What will members learn?"/></label>
          <label>Lesson notes / content<textarea rows={7} value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} placeholder="Write lesson text here. You can add structured notes and examples."/></label>
          <button className="button primary" disabled={busy}>Save as draft <ArrowRight size={16}/></button>
        </form>
        <div className="section-title"><div><span className="eyebrow">PUBLISHING & EDITING</span><h2>Learning library</h2></div><span className="count">{lessons.length} CHAPTERS</span></div>
        <AdminLibrary
          lessons={lessons}
          quizzes={quizzes}
          quizQuestions={quizQuestions}
          userId={user.id}
          onRefresh={() => loadData(user)}
          onNotice={setNotice}
          onError={setError}
          busy={busy}
          editingLessonId={editingLessonId}
          editingLessonTitle={editingLessonTitle}
          setEditingLessonTitle={setEditingLessonTitle}
          onStartEdit={(item) => { setEditingLessonId(item.id); setEditingLessonTitle(item.title); }}
          onCancelEdit={() => { setEditingLessonId(null); setEditingLessonTitle(""); }}
          onSaveTitle={saveLessonTitle}
          onTogglePublish={togglePublish}
        />
      </section> : profile.membership_status === "approved" ? <Student profile={profile} lessons={lessons} onRefresh={() => loadData(user)} /> : <Verification profile={profile} latest={latestRequest} uid={uid} setUid={setUid} submit={submitUid} busy={busy}/>}
    </main>
  </div>;
}

function Stat({ label, value }: {label: string; value: number}) {
  return <div className="surface stat"><small>{label}</small><strong>{value.toString().padStart(2, "0")}</strong></div>;
}
function AdminLibrary(props: {
  lessons: Lesson[];
  quizzes: LessonQuiz[];
  quizQuestions: QuizQuestionRow[];
  userId: string;
  onRefresh: () => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
  busy: boolean;
  editingLessonId: string | null;
  editingLessonTitle: string;
  setEditingLessonTitle: (value: string) => void;
  onStartEdit: (item: Lesson) => void;
  onCancelEdit: () => void;
  onSaveTitle: (item: Lesson) => void;
  onTogglePublish: (item: Lesson) => void;
}) {
  const [openQuizLessonId, setOpenQuizLessonId] = useState<string | null>(null);
  if (props.lessons.length === 0) return <div className="surface"><p className="empty">No lessons have been added yet. Import the eight-section curriculum above to begin.</p></div>;
  const ordered = [...props.lessons].sort((a, b) => a.module_name.localeCompare(b.module_name) || a.lesson_number - b.lesson_number);
  const modules = Array.from(new Set(ordered.map((item) => item.module_name)));
  return <div className="surface curriculum-library">
    {modules.map((moduleName) => {
      const section = CURRICULUM_SECTIONS.find((item) => moduleNameFor(item) === moduleName);
      const items = ordered.filter((item) => item.module_name === moduleName);
      return <section className="library-course" key={moduleName}>
        <header className="library-course-head">
          <div>
            {section && <span className="eyebrow">SECTION {section.roman} · {section.chapters.length} CHAPTERS · {section.totalMinutes} MIN · {section.videoCount} VIDEOS</span>}
            <h3>{section?.title ?? moduleName}</h3>
            {section && <><p>{section.subtitle}</p><small>{section.description}</small></>}
          </div>
          {section && <span className="price-reference">{section.priceLabel}</span>}
        </header>
        {items.map((item) => {
          const quiz = props.quizzes.find((q) => q.lesson_id === item.id) ?? null;
          const questions = quiz ? props.quizQuestions.filter((q) => q.quiz_id === quiz.id) : [];
          return <div key={item.id}>
            <div className="library-row editable-library-row">
              {props.editingLessonId === item.id ? <div className="title-edit">
                <input aria-label="Edit lesson title" value={props.editingLessonTitle} onChange={(event) => props.setEditingLessonTitle(event.target.value)} autoFocus/>
                <div className="title-edit-actions">
                  <button type="button" className="button approve" disabled={props.busy || !props.editingLessonTitle.trim()} onClick={() => props.onSaveTitle(item)}>Save title</button>
                  <button type="button" className="button quiet" disabled={props.busy} onClick={props.onCancelEdit}>Cancel</button>
                </div>
              </div> : <div className="library-lesson-info">
                <b>{item.lesson_number.toString().padStart(2, "0")} · {item.title}</b>
                <small>{section?.chapters[item.lesson_number - 1]?.minutes ? `${section.chapters[item.lesson_number - 1].minutes} min · ` : ""}{item.is_published ? "Published" : "Unpublished draft"} · {quiz ? `${questions.length} quiz questions · ${quiz.is_published ? "Quiz published" : "Quiz draft"}` : "Quiz not created"}</small>
              </div>}
              {props.editingLessonId !== item.id && <div className="library-row-actions">
                <button type="button" className="button quiet" disabled={props.busy} onClick={() => props.onStartEdit(item)}>Rename</button>
                <button type="button" className="button quiet" disabled={props.busy} onClick={() => setOpenQuizLessonId(openQuizLessonId === item.id ? null : item.id)}>{openQuizLessonId === item.id ? "Close quiz" : "Manage quiz"}</button>
                <button type="button" className={"button " + (item.is_published ? "reject" : "approve")} disabled={props.busy} onClick={() => props.onTogglePublish(item)}>{item.is_published ? "Unpublish" : "Publish lesson"}</button>
              </div>}
            </div>
            {openQuizLessonId === item.id && <QuizManager
              lesson={item}
              quiz={quiz}
              questions={questions}
              userId={props.userId}
              onRefresh={props.onRefresh}
              onNotice={props.onNotice}
              onError={props.onError}
            />}
          </div>;
        })}
      </section>;
    })}
  </div>;
}

function QuizManager(props: {
  lesson: Lesson;
  quiz: LessonQuiz | null;
  questions: QuizQuestionRow[];
  userId: string;
  onRefresh: () => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}) {
  const emptyDraft = () => ({ question_text: "", option_a: "", option_b: "", option_c: "", option_d: "", correct_option: "A" as "A" | "B" | "C" | "D", explanation: "" });
  const [title, setTitle] = useState(props.quiz?.title ?? `${props.lesson.title} Quiz`);
  const [passPercentage, setPassPercentage] = useState(String(props.quiz?.pass_percentage ?? 80));
  const [draft, setDraft] = useState(emptyDraft);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setTitle(props.quiz?.title ?? `${props.lesson.title} Quiz`);
    setPassPercentage(String(props.quiz?.pass_percentage ?? 80));
    setDraft(emptyDraft());
    setEditingQuestionId(null);
    setLocalError("");
  }, [props.lesson.id, props.quiz?.id]);

  const validPass = Number.isInteger(Number(passPercentage)) && Number(passPercentage) >= 1 && Number(passPercentage) <= 100;
  const ensureQuiz = async (): Promise<string | null> => {
    if (!supabase) return null;
    const settings = { title: title.trim() || `${props.lesson.title} Quiz`, pass_percentage: Number(passPercentage) };
    if (!validPass) throw new Error("Passing score must be between 1 and 100.");
    if (props.quiz) {
      const { error } = await supabase.from("lesson_quizzes").update(settings).eq("id", props.quiz.id);
      if (error) throw error;
      return props.quiz.id;
    }
    const { data, error } = await supabase.from("lesson_quizzes").insert({
      lesson_id: props.lesson.id, ...settings, is_published: false, created_by: props.userId
    }).select("id").single();
    if (error) throw error;
    return data.id as string;
  };

  const saveSettings = async () => {
    if (!supabase) return;
    setSaving(true); setLocalError("");
    try {
      const id = await ensureQuiz();
      if (!id) throw new Error("Could not create quiz.");
      await props.onRefresh();
      props.onNotice("Quiz settings saved. Add questions, then publish the quiz.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save quiz settings.";
      setLocalError(message); props.onError(message);
    }
    setSaving(false);
  };

  const saveQuestion = async () => {
    if (!supabase) return;
    if (!draft.question_text.trim() || !draft.option_a.trim() || !draft.option_b.trim() || !draft.option_c.trim() || !draft.option_d.trim()) {
      setLocalError("Enter the question and all four answer choices."); return;
    }
    setSaving(true); setLocalError("");
    try {
      const quizId = await ensureQuiz();
      if (!quizId) throw new Error("Could not create quiz.");
      const payload = {
        quiz_id: quizId,
        question_text: draft.question_text.trim(),
        option_a: draft.option_a.trim(),
        option_b: draft.option_b.trim(),
        option_c: draft.option_c.trim(),
        option_d: draft.option_d.trim(),
        correct_option: draft.correct_option,
        explanation: draft.explanation.trim() || null,
        sort_order: editingQuestionId ? (props.questions.find((q) => q.id === editingQuestionId)?.sort_order ?? props.questions.length + 1) : props.questions.length + 1
      };
      const result = editingQuestionId
        ? await supabase.from("lesson_quiz_questions").update(payload).eq("id", editingQuestionId)
        : await supabase.from("lesson_quiz_questions").insert(payload);
      if (result.error) throw result.error;
      setDraft(emptyDraft()); setEditingQuestionId(null);
      await props.onRefresh();
      props.onNotice(editingQuestionId ? "Quiz question updated." : "Question added to quiz.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save question.";
      setLocalError(message); props.onError(message);
    }
    setSaving(false);
  };

  const editQuestion = (question: QuizQuestionRow) => {
    setDraft({
      question_text: question.question_text,
      option_a: question.option_a, option_b: question.option_b,
      option_c: question.option_c, option_d: question.option_d,
      correct_option: question.correct_option, explanation: question.explanation ?? ""
    });
    setEditingQuestionId(question.id);
  };

  const deleteQuestion = async (question: QuizQuestionRow) => {
    if (!supabase) return;
    setSaving(true); setLocalError("");
    const { error } = await supabase.from("lesson_quiz_questions").delete().eq("id", question.id);
    if (error) { setLocalError(error.message); props.onError(error.message); }
    else { await props.onRefresh(); props.onNotice("Quiz question removed."); }
    setSaving(false);
  };

  const toggleQuizPublish = async () => {
    if (!supabase || !props.quiz) return;
    if (!props.quiz.is_published && props.questions.length === 0) {
      setLocalError("Add at least one question before publishing this quiz."); return;
    }
    setSaving(true); setLocalError("");
    const { error } = await supabase.from("lesson_quizzes").update({ is_published: !props.quiz.is_published }).eq("id", props.quiz.id);
    if (error) { setLocalError(error.message); props.onError(error.message); }
    else { await props.onRefresh(); props.onNotice(props.quiz.is_published ? "Quiz unpublished." : "Quiz published. Students must pass it to unlock the next lesson."); }
    setSaving(false);
  };

  return <div className="quiz-manager">
    <div className="quiz-manager-heading">
      <div><span className="eyebrow">CHAPTER ASSESSMENT</span><h4>{props.quiz?.is_published ? "Quiz is live" : "Quiz builder"}</h4><p>{props.questions.length} questions · Default pass mark 80%. Set the threshold below.</p></div>
      {props.quiz && <span className={`state ${props.quiz.is_published ? "approved" : "pending"}`}>{props.quiz.is_published ? "PUBLISHED" : "DRAFT"}</span>}
    </div>
    {localError && <p className="quiz-inline-error">{localError}</p>}
    <div className="quiz-settings">
      <label>Quiz title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Chapter checkpoint"/></label>
      <label>Passing score (%)<input type="number" min="1" max="100" value={passPercentage} onChange={(event) => setPassPercentage(event.target.value)}/></label>
      <button className="button quiet" type="button" disabled={saving || !validPass || !title.trim()} onClick={() => void saveSettings()}>Save settings</button>
      {props.quiz && <button className={`button ${props.quiz.is_published ? "reject" : "approve"}`} type="button" disabled={saving || (!props.quiz.is_published && props.questions.length === 0)} onClick={() => void toggleQuizPublish()}>{props.quiz.is_published ? "Unpublish quiz" : "Publish quiz"}</button>}
    </div>
    <div className="quiz-question-list">
      {props.questions.map((question, index) => <div className="quiz-question-admin" key={question.id}>
        <div><b>{index + 1}. {question.question_text}</b><small>A. {question.option_a} · B. {question.option_b} · C. {question.option_c} · D. {question.option_d}</small><small className="correct-answer">Correct answer: {question.correct_option}{question.explanation ? ` · ${question.explanation}` : ""}</small></div>
        <div className="library-row-actions"><button className="button quiet" type="button" disabled={saving} onClick={() => editQuestion(question)}>Edit</button><button className="button reject" type="button" disabled={saving} onClick={() => void deleteQuestion(question)}>Delete</button></div>
      </div>)}
      {props.questions.length === 0 && <p className="muted">No questions added yet. Add the first question below.</p>}
    </div>
    <div className="quiz-question-form">
      <h4>{editingQuestionId ? "Edit question" : "Add a question"}</h4>
      <label>Question<textarea rows={3} value={draft.question_text} onChange={(event) => setDraft({ ...draft, question_text: event.target.value })} placeholder="Write one clear question."/></label>
      <div className="quiz-options-grid">
        <label>Option A<input value={draft.option_a} onChange={(event) => setDraft({ ...draft, option_a: event.target.value })}/></label>
        <label>Option B<input value={draft.option_b} onChange={(event) => setDraft({ ...draft, option_b: event.target.value })}/></label>
        <label>Option C<input value={draft.option_c} onChange={(event) => setDraft({ ...draft, option_c: event.target.value })}/></label>
        <label>Option D<input value={draft.option_d} onChange={(event) => setDraft({ ...draft, option_d: event.target.value })}/></label>
      </div>
      <div className="quiz-settings">
        <label>Correct answer<select value={draft.correct_option} onChange={(event) => setDraft({ ...draft, correct_option: event.target.value as "A" | "B" | "C" | "D" })}><option value="A">Option A</option><option value="B">Option B</option><option value="C">Option C</option><option value="D">Option D</option></select></label>
        <label>Explanation (optional)<input value={draft.explanation} onChange={(event) => setDraft({ ...draft, explanation: event.target.value })} placeholder="Why is this the correct answer?"/></label>
      </div>
      <div className="title-edit-actions">
        <button className="button primary" type="button" disabled={saving} onClick={() => void saveQuestion()}>{saving ? "Saving…" : editingQuestionId ? "Update question" : "Add question"}</button>
        {editingQuestionId && <button className="button quiet" type="button" disabled={saving} onClick={() => { setEditingQuestionId(null); setDraft(emptyDraft()); }}>Cancel edit</button>}
      </div>
    </div>
  </div>;
}

function Student({profile, lessons, onRefresh}: {profile: Profile; lessons: Lesson[]; onRefresh: () => Promise<void>}) {
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [lessonContent, setLessonContent] = useState<LessonMaterial | null>(null);
  const [contentBusy, setContentBusy] = useState(false);
  const [activeQuizLessonId, setActiveQuizLessonId] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<StudentQuizData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizBusy, setQuizBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const ordered = [...lessons].sort((a, b) => a.module_name.localeCompare(b.module_name) || a.lesson_number - b.lesson_number);
  const completed = ordered.filter((lesson) => lesson.passed).length;

  const openLesson = async (lesson: Lesson) => {
    if (!supabase || !lesson.is_unlocked) return;
    setContentBusy(true); setActionError(""); setActiveLessonId(lesson.id); setLessonContent(null);
    const { data, error } = await supabase.rpc("get_lesson_content", { p_lesson_id: lesson.id });
    if (error) setActionError(error.message);
    else setLessonContent(data as LessonMaterial | null);
    setContentBusy(false);
  };

  const startQuiz = async (lesson: Lesson) => {
    if (!supabase || !lesson.is_unlocked || !lesson.quiz_is_published) return;
    setQuizBusy(true); setActionError(""); setQuizResult(null); setAnswers({});
    const { data, error } = await supabase.rpc("get_lesson_quiz", { p_lesson_id: lesson.id });
    if (error) setActionError(error.message);
    else {
      setQuiz(data as StudentQuizData);
      setActiveQuizLessonId(lesson.id);
    }
    setQuizBusy(false);
  };

  const submitQuiz = async () => {
    if (!supabase || !quiz || !activeQuizLessonId) return;
    setQuizBusy(true); setActionError("");
    const p_answers = Object.entries(answers).map(([question_id, answer]) => ({ question_id, answer }));
    const { data, error } = await supabase.rpc("submit_lesson_quiz", { p_lesson_id: activeQuizLessonId, p_answers });
    if (error) setActionError(error.message);
    else {
      const result = data as QuizResult;
      setQuizResult(result);
      if (result.passed) await onRefresh();
    }
    setQuizBusy(false);
  };

  const activeQuizLesson = ordered.find((lesson) => lesson.id === activeQuizLessonId);
  return <>
    <div className="intro student-intro"><span className="eyebrow"><CheckCircle2 size={13}/> VERIFIED MEMBER</span><h1>Welcome to your<br/><em>trading floor.</em></h1><p>Your learning path unlocks one chapter at a time. Complete the lesson quiz to continue to the next chapter.</p><span className="member-mark"><GraduationCap size={27}/> MEMBER ACCESS</span></div>
    <div className="stats"><Stat label="MEMBERSHIP" value={1}/><Stat label="COMPLETED CHAPTERS" value={completed}/><div className="surface stat"><small>MEMBER ACCOUNT</small><strong className="email-stat">{profile.email}</strong></div></div>
    <div className="section-title"><div><span className="eyebrow">YOUR CURRICULUM</span><h2>Learning library</h2></div><span className="count">{completed} / {ordered.length} COMPLETED</span></div>
    {actionError && <div className="alert danger"><span>{actionError}</span><button onClick={() => setActionError("")} aria-label="Dismiss"><XCircle size={16}/></button></div>}
    {ordered.length ? <div className="lesson-grid">{ordered.map((lesson, index) => {
      const unlocked = Boolean(lesson.is_unlocked);
      const passed = Boolean(lesson.passed);
      return <article className={`surface lesson-card ${unlocked ? "lesson-card-open" : "lesson-card-locked"}`} key={lesson.id}>
        <div className="lesson-no"><span>CHAPTER {String(index + 1).padStart(2, "0")}</span>{passed ? <CheckCircle2 size={17}/> : unlocked ? <BookOpen size={17}/> : <LockKeyhole size={17}/>}</div>
        <small className="eyebrow">{lesson.module_name}</small><h3>{lesson.title}</h3>
        <p>{lesson.summary || (unlocked ? "Study this chapter, then pass its checkpoint to continue." : "Complete the previous chapter's quiz to unlock this lesson.")}</p>
        {passed && <span className="state approved">PASSED · BEST {lesson.best_score ?? 0}%</span>}
        {!unlocked && <span className="state pending">LOCKED</span>}
        {unlocked && <div className="student-lesson-actions">
          <button className="button quiet" type="button" disabled={contentBusy} onClick={() => void openLesson(lesson)}>Open lesson</button>
          {lesson.quiz_is_published
            ? <button className="button primary" type="button" disabled={quizBusy} onClick={() => void startQuiz(lesson)}>Take quiz <ArrowRight size={14}/></button>
            : <small className="muted">Quiz not available yet</small>}
        </div>}
        {activeLessonId === lesson.id && <div className="lesson-content-panel">
          <b>{contentBusy ? "Loading lesson…" : "Lesson workspace"}</b>
          {lessonContent && <>
            {lessonContent.video_url && <div className="lesson-video-frame"><video src={lessonContent.video_url} controls playsInline preload="metadata">Your browser does not support the video element.</video></div>}
            <LessonIllustration type={lessonContent.visual_type} caption={lessonContent.visual_caption}/>
            <NarratedLesson title={lesson.title} script={lessonContent.video_script}/>
            <LessonText content={lessonContent.content_md || "Lesson notes are being prepared."}/>
          </>}
        </div>}
      </article>;
    })}</div> : <div className="surface empty-state"><BookOpen size={23}/><h3>Your first lessons are being prepared.</h3><p>Verified member lessons will appear here once they are published.</p></div>}
    {quiz && activeQuizLesson && <section className="surface quiz-taking">
      <div className="quiz-taking-head"><div><span className="eyebrow">CHAPTER CHECKPOINT</span><h2>{quiz.title}</h2><p>Answer every question. You need {quiz.pass_percentage}% to unlock the next lesson.</p></div><button className="button quiet" type="button" onClick={() => { setQuiz(null); setActiveQuizLessonId(null); setQuizResult(null); }}>Close</button></div>
      {quiz.questions.map((question, index) => <div className="quiz-take-question" key={question.id}>
        <b>{index + 1}. {question.question}</b>
        <div className="quiz-take-options">{question.options.map((option) => <label className={`quiz-take-option ${answers[question.id] === option.value ? "selected" : ""}`} key={option.value}><input type="radio" name={question.id} value={option.value} checked={answers[question.id] === option.value} disabled={Boolean(quizResult)} onChange={() => setAnswers({ ...answers, [question.id]: option.value })}/><span>{option.value}. {option.label}</span></label>)}</div>
      </div>)}
      {quizResult && <div className={`quiz-result ${quizResult.passed ? "passed" : "retry"}`}><strong>{quizResult.passed ? "Checkpoint passed!" : "Not quite — try again."}</strong><span>Score: {quizResult.score}% · {quizResult.correct_count}/{quizResult.total_questions} correct · Passing score: {quizResult.pass_percentage}%</span><p>{quizResult.passed ? "The next lesson is now unlocked." : "Review the lesson notes and retake the quiz. Your progress is saved when you pass."}</p></div>}
      {quizResult?.review && <div className="quiz-answer-review">
        <h3>Answer review</h3>
        {quizResult.review.map((item, index) => {
          const question = quiz.questions.find((candidate) => candidate.id === item.question_id);
          const chosenLabel = question?.options.find((option) => option.value === item.chosen_option)?.label ?? "";
          const correctLabel = question?.options.find((option) => option.value === item.correct_option)?.label ?? "";
          return <div className={`quiz-answer-item ${item.is_correct ? "right" : "wrong"}`} key={item.question_id}>
            <b>{index + 1}. {item.question}</b>
            <small>Your answer: {item.chosen_option}. {chosenLabel} · Correct: {item.correct_option}. {correctLabel}</small>
            <p>{item.explanation}</p>
          </div>;
        })}
      </div>}
      <div className="quiz-submit-row">
        <small className="muted">{Object.keys(answers).length} of {quiz.questions.length} answered</small>
        {quizResult && !quizResult.passed && <button className="button quiet" type="button" onClick={() => { setAnswers({}); setQuizResult(null); }}>Try again</button>}
        {!quizResult && <button className="button primary" type="button" disabled={quizBusy || Object.keys(answers).length !== quiz.questions.length} onClick={() => void submitQuiz()}>{quizBusy ? "Submitting…" : "Submit answers"} <ArrowRight size={15}/></button>}
      </div>
    </section>}
  </>;
}

function LessonText({content}: {content: string}) {
  const lines = content.split("\n");
  return <div className="lesson-prose">{lines.map((line, index) => {
    if (!line.trim()) return <div className="lesson-prose-space" key={index}/>;
    if (line.startsWith("# ")) return <h2 key={index}>{line.slice(2)}</h2>;
    if (line.startsWith("## ")) return <h3 key={index}>{line.slice(3)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={index}>{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <p className="lesson-bullet" key={index}>• {line.slice(2)}</p>;
    const numbered = line.match(/^\d+\.\s+(.*)$/);
    if (numbered) return <p className="lesson-step" key={index}>{line}</p>;
    if (line.startsWith("**") && line.endsWith("**")) return <p className="lesson-emphasis" key={index}>{line.replaceAll("**","")}</p>;
    return <p key={index}>{line}</p>;
  })}</div>;
}

function SetupScreen() {
  return <div className="setup"><div className="setup-card"><span className="logo-mark">TC</span><span className="eyebrow">THE TRADE COLLECTIVE</span><h1>Your trading room<br/><em>is taking shape.</em></h1><p>The app code is ready for Supabase connection. Add your Supabase project URL and public anon/publishable key as environment variables in your hosting provider.</p><div className="env"><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_ANON_KEY</code></div><p className="muted">Then run the SQL migration in <b>supabase/migrations</b>. See SETUP.md for the admin setup steps. Never expose a service-role key in the frontend.</p></div></div>;
}
function AuthScreen(props: {mode: "login" | "signup"; setMode: (m: "login" | "signup") => void; name: string; setName: (v: string) => void; email: string; setEmail: (v: string) => void; password: string; setPassword: (v: string) => void; busy: boolean; error: string; notice: string; submit: (e: FormEvent<HTMLFormElement>) => void}) {
  return <div className="auth-layout"><section className="auth-visual"><a className="wordmark" href="#"><span className="logo-mark">TC</span><span><b>THE TRADE</b><small>COLLECTIVE</small></span></a><div className="visual-copy"><span className="eyebrow">STRUCTURE. DISCIPLINE. EXECUTION.</span><h1>Trade with<br/><em>intention.</em></h1><p>A focused learning environment for traders committed to understanding the market, refining their process, and building consistency.</p><div className="visual-foot"><span>01 / LEARN</span><span>02 / PRACTICE</span><span>03 / EXECUTE</span></div></div><div className="orb orb-a"/><div className="orb orb-b"/></section><section className="auth-side"><div className="auth-card"><span className="eyebrow">MEMBER ACCESS</span><h2>{props.mode === "login" ? "Welcome back." : "Join the collective."}</h2><p>{props.mode === "login" ? "Sign in to continue your trading education." : "Create an account to begin member verification."}</p>{(props.error || props.notice) && <div className={"alert " + (props.error ? "danger" : "success")}>{props.error || props.notice}</div>}<form className="stack" onSubmit={props.submit}>{props.mode === "signup" && <label>Full name<input value={props.name} onChange={(e) => props.setName(e.target.value)} autoComplete="name" required placeholder="Your name"/></label>}<label>Email address<input type="email" value={props.email} onChange={(e) => props.setEmail(e.target.value)} autoComplete="email" required placeholder="you@example.com"/></label><label>Password<input type="password" value={props.password} onChange={(e) => props.setPassword(e.target.value)} minLength={8} autoComplete={props.mode === "login" ? "current-password" : "new-password"} required placeholder="At least 8 characters"/></label><button className="button primary full" disabled={props.busy}>{props.busy ? "Please wait…" : props.mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={17}/></button></form><p className="switch">{props.mode === "login" ? "New to the collective?" : "Already have an account?"} <button onClick={() => props.setMode(props.mode === "login" ? "signup" : "login")}>{props.mode === "login" ? "Create an account" : "Sign in"}</button></p><div className="security"><LockKeyhole size={14}/> Account authentication is securely handled by Supabase.</div></div></section></div>;
}
function Verification(props: {profile: Profile; latest: AccessRequest | null; uid: string; setUid: (v: string) => void; submit: (e: FormEvent<HTMLFormElement>) => void; busy: boolean}) {
  const pending = props.latest?.status === "pending" || props.profile.membership_status === "pending";
  const rejected = props.latest?.status === "rejected" || props.profile.membership_status === "rejected";
  return <><div className="intro"><span className="eyebrow">MEMBERSHIP GATEWAY</span><h1>One more step<br/><em>to enter.</em></h1><p>Access to the learning area is reserved for verified members of The Trade Collective.</p></div><div className="verification-grid"><section className="surface verify-card"><span className={"state " + (pending ? "pending" : rejected ? "rejected" : "neutral")}>{pending ? <><Clock3 size={14}/> UNDER REVIEW</> : rejected ? <><XCircle size={14}/> NOT VERIFIED</> : "VERIFICATION REQUIRED"}</span><h2>{pending ? "Your details are with our team." : rejected ? "We couldn't verify this referral." : "Connect your VT Markets account."}</h2><p>{pending ? "Your VT Markets UID was submitted. An administrator will check that the account was registered through the official referral link." : rejected ? (props.latest?.admin_note || "Review your UID and referral registration details, then submit a new request.") : "Enter the UID for the VT Markets account you registered using our referral link. Verification is completed manually by our team."}</p>{!pending && <form className="stack" onSubmit={props.submit}><label>VT Markets UID<input value={props.uid} onChange={(e) => props.setUid(e.target.value)} placeholder="Enter your VT Markets UID" required/></label><button className="button primary" disabled={props.busy || !props.uid.trim()}>{props.busy ? "Submitting…" : "Submit for verification"}<ArrowRight size={16}/></button></form>}</section><aside className="surface process"><span className="eyebrow">HOW IT WORKS</span>{["Create your member account","Submit your VT Markets UID","Our team verifies your referral","Access published lessons"].map((item, i) => <div className="step" key={item}><span>0{i+1}</span><b>{item}</b></div>)}<p className="warning"><CircleAlert size={16}/> Never share your broker password or trading account credentials. Your UID is sufficient for review.</p></aside></div><p className="muted small">Signed in as {props.profile.email}</p></>;
}

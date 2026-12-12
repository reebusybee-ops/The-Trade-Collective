# The Trade Collective — setup guide

## 1. Create a Supabase project

A Supabase login/account alone is not enough; this application needs a **project**.

1. Open https://supabase.com/dashboard and create a new project.
2. Choose an organization, project name, strong database password, and region.
3. Wait for the project to finish provisioning.
4. In **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard layout), copy:
   - Project URL
   - Public publishable key (preferred) or legacy anon key
5. Do not copy or expose the service_role / secret key.

## 2. Apply the database migration

1. In the Supabase project, open **SQL Editor**.
2. Open `supabase/migrations/202612120001_initial_schema.sql` in this repository.
3. Paste the complete SQL into a new query and run it.
4. The migration creates the member profiles, referral requests, lesson library, signup trigger, and Row Level Security policies.
5. After the first migration has been applied, open a **second new query** and run the latest complete contents of `supabase/migrations/202612120002_sequential_quizzes.sql`. This adds chapter quiz tables, private answer keys, server-side grading, member progress, sequential lesson unlocks, narration scripts and chart-illustration fields. If you already ran an earlier version of migration 002, run the latest file again so the new columns and post-submission answer review function are installed; the migration uses safe `IF NOT EXISTS` and `CREATE OR REPLACE` statements.

## 3. Create your first administrator

1. Sign up for The Trade Collective from the app using the email you intend to use as the owner/admin.
2. Confirm the email if email confirmation is enabled.
3. In Supabase SQL Editor, run:

```sql
select id, email, role from public.profiles;
```

4. Copy the UUID for your own account and run this statement with your real UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR-AUTH-USER-UUID';
```

Only the project owner should promote administrators. Public sign-up never sets an admin role.

## 4. Configure the frontend

For local development, create a `.env.local` file in the repository root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

Then run:

```bash
npm install
npm run dev
```

For hosting (for example Vercel or Netlify), add the same two variables in the hosting project's environment-variable settings, then redeploy.

The public anon/publishable key is designed to be used by the browser when Row Level Security is configured. Never put a Supabase service_role/secret key in a `VITE_*` variable, source file, or GitHub repository.

## 5. Configure authentication

In Supabase **Authentication → URL Configuration**, set the Site URL to your deployed app URL and add your local URL and deployed URL to the Redirect URLs allowlist. Under Authentication → Providers → Email, choose whether email confirmation is required.

## Current functionality

- Email/password sign-up and sign-in through Supabase Auth.
- Automatic member profile creation after sign-up.
- VT Markets UID submission for manual referral review.
- Admin-only approval/rejection queue.
- Membership status sync in the database.
- Admin lesson drafting, publishing, and editable chapter titles.
- Per-chapter quiz builder with four answer options and a configurable passing score (80% default).
- Server-side quiz grading; correct answers are never sent to student browsers.
- Sequential chapter unlocks: members must pass the current published chapter quiz before the next published chapter unlocks.
- One-click complete learning-pack import: 112 chapter notes, hypothetical XAUUSD examples, eight chart-diagram styles, narration scripts, and five chapter-specific draft quiz questions per chapter.
- Free narrated visual lessons use browser speech synthesis; they are not exported MP4 presenter videos and do not require a HeyGen subscription.
- Lesson notes and quiz questions are protected by database policies and secure RPC functions.

## Import the complete course into the live database

1. Apply migration `202612120002_sequential_quizzes.sql` in Supabase SQL Editor after migration `202612120001_initial_schema.sql`.
2. Sign in to The Trade Collective as admin and open **Build the learning library**.
3. Click **Import complete learning pack**. This fills missing content for existing chapter rows and creates missing chapter rows, quiz records, five questions per chapter, narration scripts and illustration metadata. Existing non-empty lesson notes and existing quiz questions are preserved.
4. Review the draft lessons and quizzes. Publish a quiz and its lesson when ready; the member sequence unlocks one chapter at a time after passing the configured score.

The current in-site narration uses browser-provided speech voices. It does not generate a downloadable video file. Later, an AI presenter video can be attached through the lesson's video URL field without changing the quiz progression.

## Important referral verification boundary

A submitted VT Markets UID is only a claim to review; it does not prove the account was created under your referral link. The administrator must independently confirm attribution in the appropriate VT Markets partner/referral records before approving access. Do not ask members for broker passwords, trading passwords, or OTPs.

## Remaining production work

This repository currently provides the core portal and database gate. Before public launch, test the complete auth lifecycle, email confirmation, admin promotion, RLS behavior using separate student/admin accounts, and deployed redirects. Apply both database migrations, then create and publish the quiz for each lesson. Add your actual lesson content, charts, videos, and downloadable resources before announcing the learning library as complete. Consider changing this GitHub repository to **Private** while it is being developed.

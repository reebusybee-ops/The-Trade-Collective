import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, Clock3, GraduationCap, LockKeyhole, LogOut, ShieldCheck, Users, XCircle } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { CURRICULUM_SECTIONS, moduleNameFor } from "./data/curriculum";

type Profile = { id: string; email: string; display_name: string | null; role: "student" | "admin"; membership_status: "not_submitted" | "pending" | "approved" | "rejected" };
type AccessRequest = { id: string; user_id: string; vt_uid: string; status: "pending" | "approved" | "rejected"; admin_note: string | null; created_at: string; reviewed_at: string | null };
type Lesson = {
  id: string; title: string; summary: string | null; module_name: string;
  lesson_number: number; content_md: string | null; is_published: boolean;
  is_unlocked?: boolean; passed?: boolean; best_score?: number; attempts?: number;
  quiz_title?: string | null; pass_percentage?: number | null;
  quiz_is_published?: boolean; question_count?: number;
};
type LessonQuiz = { id: string; lesson_id: string; title: string; pass_percentage: number; is_published: boolean };
type QuizQuestionRow = {
  id: string; quiz_id: string; question_text: string; option_a: string; option_b: string;
  option_c: string; option_d: string; correct_option: "A" | "B" | "C" | "D";
  explanation: string | null; sort_order: number;
};
type StudentQuizQuestion = { id: string; question: string; options: { value: string; label: string }[] };
type StudentQuizData = { quiz_id: string; title: string; pass_percentage: number; questions: StudentQuizQuestion[] };
type QuizResult = { score: number; correct_count: number; total_questions: number; pass_percentage: number; passed: boolean };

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
        <div className="section-title"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h2>Build the learning library</h2></div><button type="button" className="button primary" disabled={busy || missingCurriculumCount === 0} onClick={() => void importCurriculum()}>{busy ? "Working…" : `Import ${missingCurriculumCount} chapter titles`} <ArrowRight size={15}/></button></div>
        <p className="muted curriculum-note">Import the eight course sections from your references. All chapters start as unpublished drafts. You can rename each title, add notes and learning materials, then publish when ready.</p>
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
        {items.map((item) => <div className="library-row editable-library-row" key={item.id}>
          {props.editingLessonId === item.id ? <div className="title-edit">
            <input aria-label="Edit lesson title" value={props.editingLessonTitle} onChange={(event) => props.setEditingLessonTitle(event.target.value)} autoFocus/>
            <div className="title-edit-actions">
              <button type="button" className="button approve" disabled={props.busy || !props.editingLessonTitle.trim()} onClick={() => props.onSaveTitle(item)}>Save title</button>
              <button type="button" className="button quiet" disabled={props.busy} onClick={props.onCancelEdit}>Cancel</button>
            </div>
          </div> : <div className="library-lesson-info">
            <b>{item.lesson_number.toString().padStart(2, "0")} · {item.title}</b>
            <small>{section?.chapters[item.lesson_number - 1]?.minutes ? `${section.chapters[item.lesson_number - 1].minutes} min · ` : ""}{item.is_published ? "Published" : "Unpublished draft"}</small>
          </div>}
          {props.editingLessonId !== item.id && <div className="library-row-actions">
            <button type="button" className="button quiet" disabled={props.busy} onClick={() => props.onStartEdit(item)}>Rename</button>
            <button type="button" className={"button " + (item.is_published ? "reject" : "approve")} disabled={props.busy} onClick={() => props.onTogglePublish(item)}>{item.is_published ? "Unpublish" : "Publish"}</button>
          </div>}
        </div>)}
      </section>;
    })}
  </div>;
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
function Student({profile, lessons}: {profile: Profile; lessons: Lesson[]}) {
  return <><div className="intro student-intro"><span className="eyebrow"><CheckCircle2 size={13}/> VERIFIED MEMBER</span><h1>Welcome to your<br/><em>trading floor.</em></h1><p>Your learning space is open. Study the material, practice deliberately, and build a repeatable process.</p><span className="member-mark"><GraduationCap size={27}/> MEMBER ACCESS</span></div><div className="stats"><Stat label="MEMBERSHIP" value={1}/><Stat label="PUBLISHED LESSONS" value={lessons.length}/><div className="surface stat"><small>MEMBER ACCOUNT</small><strong className="email-stat">{profile.email}</strong></div></div><div className="section-title"><div><span className="eyebrow">YOUR CURRICULUM</span><h2>Learning library</h2></div><span className="count">{lessons.length} PUBLISHED</span></div>{lessons.length ? <div className="lesson-grid">{lessons.map((l) => <article className="surface lesson-card" key={l.id}><div className="lesson-no">{l.lesson_number.toString().padStart(2, "0")} <BookOpen size={17}/></div><small className="eyebrow">{l.module_name}</small><h3>{l.title}</h3><p>{l.summary}</p>{l.content_md && <details><summary>Open lesson notes</summary><pre>{l.content_md}</pre></details>}</article>)}</div> : <div className="surface empty-state"><BookOpen size={23}/><h3>Your first lessons are being prepared.</h3><p>You have verified member access. Lessons will appear here as soon as they are published.</p></div>}</>;
}

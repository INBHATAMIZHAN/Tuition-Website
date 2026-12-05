import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminLogin, adminLogout, adminSession } from "@/lib/admin-auth.functions";
import {
  connectAdminFirebase,
  describeError,
  disconnectAdminFirebase,
  subscribeAdmissions,
} from "@/lib/admin-data";
import { mergeContent, saveSiteContent, subscribeSiteContent, type SiteContent } from "@/lib/site";
import { subscribeStudents, type Student } from "@/lib/students";
import { AdmissionsManager } from "@/components/admin/AdmissionsManager";
import { HomepageEditor, JoiningEditor, QuotesEditor, StyleEditor } from "@/components/admin/ContentEditor";
import { StudentsManager } from "@/components/admin/StudentsManager";
import { TreeEditor } from "@/components/admin/TreeEditor";
import { btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

// Not linked from anywhere on the public website — reachable only by typing /admin.
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Inba Academy" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => adminSession(),
    staleTime: 0,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="text-muted-foreground">Checking sign-in…</p>
      </div>
    );
  }
  if (!data?.authenticated) {
    return <Login onSuccess={() => void qc.invalidateQueries({ queryKey: ["admin-session"] })} />;
  }
  return (
    <Panel
      onLogout={async () => {
        await adminLogout();
        await disconnectAdminFirebase();
        await qc.invalidateQueries({ queryKey: ["admin-session"] });
      }}
    />
  );
}

/* -------------------------------- Login -------------------------------- */
function Login({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await adminLogin({ data: { username, password } });
      if (res.ok) {
        await connectAdminFirebase().catch(() => undefined);
        onSuccess();
      } else setError("Incorrect username or password.");
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="glass-card w-full max-w-sm space-y-5 p-6 sm:p-8" autoComplete="off">
        <div className="text-center">
          <div className="text-4xl" aria-hidden>🔐</div>
          <h1 className="mt-2 font-display text-2xl text-gold-glow">Admin Login</h1>
          <p className="text-sm text-muted-foreground">Inba Academy</p>
        </div>
        <label className="block">
          <span className="text-sm text-muted-foreground">Username</span>
          <input
            className={inputCls}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </label>
        <label className="block">
          <span className="text-sm text-muted-foreground">Password</span>
          <div className="relative">
            <input
              className={`${inputCls} pr-16`}
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-xs text-primary hover:bg-primary/10"
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <button disabled={busy} className="btn-knowledge w-full disabled:opacity-60">
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

/* -------------------------------- Panel -------------------------------- */
type Tab = "admissions" | "joining" | "students" | "tree" | "homepage" | "quotes" | "style";
const CONTENT_TABS: Tab[] = ["joining", "homepage", "quotes", "style"];

function Panel({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("admissions");
  const [students, setStudents] = useState<Student[] | null>(null);
  const [pending, setPending] = useState(0);

  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraftState] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Re-attach the Firebase admin identity after a page reload, then start listening.
    void connectAdminFirebase()
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);
  useEffect(() => (ready ? subscribeStudents(setStudents) : undefined), [ready]);
  useEffect(
    () =>
      !ready
        ? undefined
        : subscribeSiteContent(
        (c) => {
          setSaved(c);
          setDraftState((d) => d ?? c);
        },
        (e) => {
          toast.error(describeError(e));
          setDraftState((d) => d ?? mergeContent(null));
        },
      ),
    [ready],
  );

  const setDraft = (fn: (d: SiteContent) => SiteContent) => setDraftState((d) => (d ? fn(d) : d));
  const dirty = !!draft && !!saved && JSON.stringify(mergeContent(draft)) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function saveContent() {
    if (!draft) return;
    setSaving(true);
    try {
      await saveSiteContent(mergeContent(draft));
      toast.success("Website updated — visitors see the changes now");
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setSaving(false);
    }
  }

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "admissions", label: "New Joinings", badge: pending },
    { id: "joining", label: "New Joining Page" },
    { id: "students", label: "Students" },
    { id: "tree", label: "Tree Layout" },
    { id: "homepage", label: "Homepage" },
    { id: "quotes", label: "Quotes" },
    { id: "style", label: "Style & Images" },
  ];

  const isContent = CONTENT_TABS.includes(tab);

  return (
    <div className="min-h-dvh pb-28">
      <header className="sticky top-0 z-40 border-b border-primary/20 bg-background/90 px-3 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="font-display text-lg font-bold text-gold-glow">Inba Academy · Admin</p>
            <p className="hidden text-xs text-muted-foreground sm:block">Everything you change here goes live on the website.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <a href="/" target="_blank" rel="noreferrer" className={btnGhost}>View site ↗</a>
            <button type="button" className={btnGhost} onClick={onLogout}>Log out</button>
          </div>
        </div>
        <nav className="mx-auto -mb-px flex max-w-6xl gap-1 overflow-x-auto pb-2" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === t.id ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-white/10"
              }`}
            >
              {t.label}
              {!!t.badge && (
                <span className="ml-2 rounded-full bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">{t.badge}</span>
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4">
        {!ready && <p className="text-muted-foreground">Connecting…</p>}
        {ready && tab === "admissions" && <AdmissionsManager students={students} onCount={setPending} />}
        {tab === "students" && <StudentsManager students={students} />}
        {tab === "tree" && <TreeEditor students={students} />}
        {isContent && !draft && <p className="text-muted-foreground">Loading…</p>}
        {isContent && draft && tab === "joining" && <JoiningEditor draft={draft} setDraft={setDraft} />}
        {isContent && draft && tab === "homepage" && <HomepageEditor draft={draft} setDraft={setDraft} />}
        {isContent && draft && tab === "quotes" && <QuotesEditor draft={draft} setDraft={setDraft} />}
        {isContent && draft && tab === "style" && <StyleEditor draft={draft} setDraft={setDraft} />}
      </main>

      {/* keeps the New Joinings badge fresh while another tab is open */}
      {ready && tab !== "admissions" && <HiddenAdmissionCount onCount={setPending} />}

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-primary/40 bg-background/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-primary">You have unsaved website changes</p>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} onClick={() => saved && setDraftState(saved)} disabled={saving}>
                Discard
              </button>
              <button type="button" className={btnPrimary} onClick={() => void saveContent()} disabled={saving}>
                {saving ? "Saving…" : "Save & publish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HiddenAdmissionCount({ onCount }: { onCount: (n: number) => void }) {
  useEffect(
    () =>
      subscribeAdmissions((rows) =>
        onCount(rows.filter((r) => r.status === "pending_verification" || r.status === "verified").length),
      ),
    [onCount],
  );
  return null;
}

import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { KnowledgeBackground } from "@/components/KnowledgeBackground";
import { Nav } from "@/components/Nav";
import { fetchStudent, subscribeStudent } from "@/lib/students";
import { PaymentDialog } from "@/components/PaymentDialog";
import { PerformanceDialog } from "@/components/PerformanceDialog";
import { EduIcon } from "@/components/EduGraphics";
import boy from "@/assets/student-boy.png";
import girl from "@/assets/student-girl.png";
import { mediaUrl } from "@/lib/media";

export const Route = createFileRoute("/student/$id")({
  head: () => ({
    meta: [
      { title: "Student Profile — Inba Academy" },
      { name: "description", content: "Student profile with learning progress and monthly fee status." },
      { property: "og:title", content: "Student Profile — Inba Academy" },
      { property: "og:description", content: "View student learning progress and monthly fee status at Inba Academy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StudentPage,
});

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-primary font-bold">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-input overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${value}%`, background: "var(--gradient-gold)" }}
        />
      </div>
    </div>
  );
}

function StudentPage() {
  const { id } = useParams({ from: "/student/$id" });
  const queryClient = useQueryClient();
  const { data: student, isLoading, isError, refetch } = useQuery({
    queryKey: ["student", id],
    queryFn: () => fetchStudent(id),
    // Always read the latest server state so any browser sees updated fee status
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
  });
  const [payOpen, setPayOpen] = useState(false);
  const [perfOpen, setPerfOpen] = useState(false);

  useEffect(
    () =>
      subscribeStudent(id, (latest) => {
        queryClient.setQueryData(["student", id], latest);
        if (latest) {
          queryClient.setQueryData(["students"], (current: unknown) => {
            if (!Array.isArray(current)) return current;
            return current.map((item) =>
              typeof item === "object" && item !== null && "id" in item && item.id === id
                ? latest
                : item,
            );
          });
        }
      }),
    [id, queryClient],
  );

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <KnowledgeBackground />
        <p className="text-muted-foreground">Loading profile…</p>
      </div>
    );

  if (isError || !student)
    return (
      <div className="relative min-h-screen">
        <KnowledgeBackground variant="night" />
        <Nav />
        <main className="relative z-10 min-h-screen flex items-center justify-center px-4 pt-24">
          <div className="glass-card max-w-md p-8 text-center">
            <div className="text-5xl" aria-hidden>🌳</div>
            <h1 className="mt-4 font-display text-3xl text-gold-glow">Profile Has Moved</h1>
            <p className="mt-3 text-muted-foreground">
              This older student link is no longer active. Open the Student Portal to choose one of the current profiles.
            </p>
            <Link to="/dashboard" className="btn-knowledge mt-6 inline-flex">
              Open Student Portal
            </Link>
          </div>
        </main>
      </div>
    );

  const isPaid = student.monthly_fee_status === "paid";
  const isPending = student.monthly_fee_status === "pending_verification";
  const isUnpaid = student.monthly_fee_status === "pending";
  const avatar =
    mediaUrl(student.photo_url) ?? (student.name.charCodeAt(0) % 2 === 0 ? boy : girl);

  return (
    <div className="relative min-h-dvh">
      <KnowledgeBackground variant="night" />
      <Nav />

      <main className="relative z-10 pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 max-w-6xl mx-auto">
        <Link to="/dashboard" className="text-sm text-primary hover:underline">
          ← Back to the Tree
        </Link>

        <div className="mt-4 sm:mt-6 grid md:grid-cols-[380px_1fr] gap-5 sm:gap-8">
          {/* Character */}
          <div className="relative glass-card p-6 flex flex-col items-center justify-end min-h-[300px] sm:min-h-[420px] overflow-hidden">
            <div
              className="absolute inset-0 -z-10 opacity-70"
              style={{
                background:
                  "radial-gradient(ellipse at bottom, oklch(0.55 0.22 285 / 0.5), transparent 70%)",
              }}
            />
            <img
              src={avatar}
              alt={`${student.name} as an animated character`}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const el = e.currentTarget;
                if (el.src !== girl && el.src !== boy) el.src = girl;
              }}
              className="max-h-64 sm:max-h-96 w-auto object-contain animate-wave-hand"
              style={{ filter: "drop-shadow(0 20px 40px oklch(0 0 0 / 0.5))" }}
            />
            <div className="glass-gold rounded-2xl px-4 py-2 mt-4 text-center">
              <p className="font-display text-xl">Hi, I'm {student.name.split(" ")[0]}! 👋</p>
            </div>
          </div>

          {/* Profile */}
          <div className="space-y-6">
            <div className="glass-card p-4 sm:p-6">
              <h1 className="font-display text-2xl sm:text-3xl text-gold-glow break-words">{student.name}</h1>
              <p className="text-muted-foreground">
                {student.standard} · {student.school_name}
              </p>

              {/* Overall Performance */}
              <button
                type="button"
                onClick={() => setPerfOpen(true)}
                className="mt-6 flex w-full items-center gap-4 rounded-2xl border border-primary/50 p-4 text-left transition hover:border-primary hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-ring"
                style={{ background: "linear-gradient(135deg, oklch(0.82 0.17 85 / 0.14), oklch(0.82 0.17 85 / 0.04))" }}
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-primary-foreground"
                  style={{ background: "var(--gradient-gold)", boxShadow: "var(--shadow-gold)" }}
                >
                  <EduIcon name="chart" size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold text-foreground">Overall Performance</span>
                  <span className="block text-xs text-muted-foreground">
                    View marks, total and rank from the school progress report
                  </span>
                </span>
                <span aria-hidden className="text-2xl text-primary">→</span>
              </button>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-6">
                {student.attendance_pct !== null && (
                  <div className="glass-card p-4">
                    <p className="text-xs text-muted-foreground">Attendance</p>
                    <p className="text-2xl font-bold text-primary">{student.attendance_pct}%</p>
                  </div>
                )}
                <div className="glass-card p-4">
                  <p className="text-xs text-muted-foreground">Standard</p>
                  <p className="text-sm font-semibold">{student.standard}</p>
                </div>
              </div>

              {student.attendance_pct !== null && (
                <div className="mt-6 space-y-3">
                  <StatBar label="Attendance" value={student.attendance_pct} />
                  <StatBar
                    label="Overall Performance"
                    value={Math.min(100, student.attendance_pct + 3)}
                  />
                  <StatBar
                    label="Homework Completion"
                    value={Math.max(60, student.attendance_pct - 5)}
                  />
                </div>
              )}

              {(student.strong_subjects.length > 0 || student.weak_subjects.length > 0) && (
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">💪 Strong In</p>
                  <div className="flex flex-wrap gap-2">
                    {student.strong_subjects.map((s) => (
                      <span
                        key={s}
                        className="text-xs px-3 py-1 rounded-full glass-gold text-primary font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">🎯 Needs Focus</p>
                  <div className="flex flex-wrap gap-2">
                    {student.weak_subjects.length ? (
                      student.weak_subjects.map((s) => (
                        <span
                          key={s}
                          className="text-xs px-3 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-success">All-rounder ✨</span>
                    )}
                  </div>
                </div>
                </div>
              )}

              {student.recent_report && (
                <div className="mt-6 p-4 rounded-2xl bg-secondary/20 border border-secondary/30">
                  <p className="text-xs text-muted-foreground mb-1">📜 Recent Report</p>
                  <p className="text-sm italic">"{student.recent_report}"</p>
                </div>
              )}
            </div>

            {/* Fee Status */}
            <div className="glass-card p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl">Monthly Fee</h2>
                <span className="text-xl font-bold text-primary shrink-0">₹{student.monthly_fee_amount}</span>
              </div>

              {isPaid && (
                <div className="rounded-2xl p-4 border border-success/40 bg-success/10 flex items-center gap-3 animate-glow-pulse">
                  <span className="text-3xl">✅</span>
                  <div>
                    <p className="font-semibold text-success">Paid Successfully</p>
                    <p className="text-xs text-muted-foreground">
                      Paid on {new Date(student.fee_paid_at ?? "").toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {isPending && (
                <div className="rounded-2xl p-4 border border-primary/40 bg-primary/10 flex items-center gap-3">
                  <span className="text-3xl animate-sparkle">⏳</span>
                  <div>
                    <p className="font-semibold text-primary">Payment Under Verification</p>
                    <p className="text-xs text-muted-foreground">
                      The administrator will confirm shortly.
                    </p>
                  </div>
                </div>
              )}

              {isUnpaid && (
                <>
                  <p className="mb-4 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground">
                    Fee status: <span className="font-semibold text-foreground">Not paid</span>
                  </p>
                  <button
                    className="w-full min-h-14 rounded-2xl py-4 font-bold text-lg animate-glow-pulse text-white active:scale-[0.99]"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.65 0.24 25) 0%, oklch(0.55 0.26 15) 100%)",
                    }}
                    onClick={() => setPayOpen(true)}
                  >
                    💳 Pay Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <PerformanceDialog open={perfOpen} onClose={() => setPerfOpen(false)} student={student} />

      <PaymentDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        studentId={student.id}
        amount={student.monthly_fee_amount}
        onSubmitted={refetch}
      />
    </div>
  );
}

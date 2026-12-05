import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { EduIcon } from "@/components/EduGraphics";
import { EXAMS, SUBJECTS } from "@/lib/performance";
import type { ExamRecord, PerformanceReport, Student } from "@/lib/students";

// Report-card "paper" palette: pink paper, indigo ink, red pen for totals.
const PAPER = "#f6b4cd";
const PAPER_DARK = "#eea0bf";
const INK = "#2b1d78";
const RED = "#c1272d";

const th = "border px-2 py-2 text-center font-semibold align-middle";
const td = "border px-2 py-3 text-center align-middle";

function Fraction({ top, bottom }: { top: number; bottom: number }) {
  return (
    <span className="inline-flex flex-col items-center leading-tight">
      <span className="font-bold" style={{ color: RED }}>{top}</span>
      <span className="mt-0.5 border-t pt-0.5 text-xs" style={{ color: RED, borderColor: RED }}>{bottom}</span>
    </span>
  );
}

function Signed({ date, label }: { date?: string; label: string }) {
  return (
    <span className="inline-flex flex-col items-center gap-0.5">
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold text-white"
        style={{ background: "#1f9d55" }}
        aria-label={`${label} signed`}
      >
        ✓
      </span>
      <span className="text-[11px] font-semibold">Signed</span>
      {date && <span className="text-[11px]">{date}</span>}
    </span>
  );
}

function ExamRow({ label, rec }: { label: string; rec?: ExamRecord }) {
  return (
    <tr style={{ height: 72 }}>
      {/* sticky first column keeps the test name visible while scrolling sideways */}
      <th
        scope="row"
        className="sticky left-0 z-[1] border px-2 py-2 text-left font-semibold"
        style={{ background: PAPER_DARK }}
      >
        {label}
      </th>
      <td className={td}>
        {rec?.date_from ? (
          <span className="inline-flex flex-col leading-tight">
            <span>{rec.date_from}</span>
            {rec.date_to && <span className="mt-0.5 border-t pt-0.5">{rec.date_to}</span>}
          </span>
        ) : null}
      </td>
      {SUBJECTS.map((s) => {
        const m = rec?.subjects[s.key];
        return (
          <td key={s.key} className={`${td} text-base font-semibold`}>
            {m?.marks != null ? (
              s.graded && m.grade ? (
                <span className="inline-flex flex-col items-center leading-tight">
                  <span>{m.marks}</span>
                  <span className="mt-0.5 border-t pt-0.5 text-xs">{m.grade}</span>
                </span>
              ) : (
                m.marks
              )
            ) : null}
          </td>
        );
      })}
      <td className={td}>
        {rec?.total != null && rec.total_max != null ? <Fraction top={rec.total} bottom={rec.total_max} /> : null}
      </td>
      <td className={`${td} font-semibold`}>
        {rec?.rank != null ? (
          rec.rank_of != null ? (
            <span className="inline-flex flex-col items-center leading-tight">
              <span>{rec.rank}</span>
              <span className="mt-0.5 border-t pt-0.5 text-xs">{rec.rank_of}</span>
            </span>
          ) : (
            rec.rank
          )
        ) : null}
      </td>
      <td className={td}>{rec?.class_teacher_signed ? <Signed date={rec.class_teacher_date} label="Class teacher" /> : null}</td>
      <td className={td}>{rec?.principal_signed ? <Signed label="Principal" /> : null}</td>
      <td className={td}>{rec?.parent_signed ? <Signed label="Parent" /> : null}</td>
    </tr>
  );
}

function Summary({ report }: { report: PerformanceReport }) {
  const done = report.exams.filter((e) => e.total != null && e.total_max);
  if (done.length === 0) return null;
  const latest = done[done.length - 1];
  const prev = done.length > 1 ? done[done.length - 2] : null;
  const pct = ((latest.total! / latest.total_max!) * 100).toFixed(1);
  const diff = prev ? latest.total! - prev.total! : null;
  const label = EXAMS.find((e) => e.key === latest.exam)?.label ?? "Latest";

  const cards: { k: string; v: string; sub?: string; tone?: string }[] = [
    { k: "Latest Exam", v: label, sub: latest.date_from ? `${latest.date_from} – ${latest.date_to ?? ""}` : undefined },
    { k: "Total", v: `${latest.total} / ${latest.total_max}`, sub: `${pct}%` },
    { k: "Class Rank", v: latest.rank != null ? `#${latest.rank}` : "—", sub: latest.rank_of ? `of ${latest.rank_of} students` : undefined },
  ];
  if (diff !== null) {
    cards.push({
      k: `Change since ${EXAMS.find((e) => e.key === prev!.exam)?.label}`,
      v: `${diff > 0 ? "▲ +" : diff < 0 ? "▼ " : ""}${diff}`,
      sub: "total marks",
      tone: diff > 0 ? "text-success" : diff < 0 ? "text-accent" : undefined,
    });
  }

  return (
    <div className={`grid gap-3 grid-cols-2 ${cards.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {cards.map((c) => (
        <div key={c.k} className="glass-card p-4">
          <p className="text-xs text-muted-foreground">{c.k}</p>
          <p className={`mt-1 text-xl font-bold ${c.tone ?? "text-primary"}`}>{c.v}</p>
          {c.sub && <p className="text-xs text-muted-foreground">{c.sub}</p>}
        </div>
      ))}
    </div>
  );
}

export function PerformanceDialog({
  open,
  onClose,
  student,
}: {
  open: boolean;
  onClose: () => void;
  student: Student;
}) {
  const report = student.performance ?? null;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!open) setScrolled(false);
  }, [open]);

  const byKey = new Map((report?.exams ?? []).map((e) => [e.exam, e]));

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="safe-bottom fixed inset-0 z-[61] flex flex-col bg-background sm:inset-4 sm:rounded-3xl sm:border sm:border-primary/30 sm:shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-primary/20 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-primary-foreground"
              style={{ background: "var(--gradient-gold)" }}
            >
              <EduIcon name="chart" size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="font-display text-lg font-bold leading-tight text-foreground sm:text-2xl">
                Overall Performance
              </DialogPrimitive.Title>
              <p className="truncate text-xs text-muted-foreground sm:text-sm">
                {student.name} · {student.standard}
              </p>
            </div>
            <DialogPrimitive.Close
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 text-primary transition hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Close performance report"
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
            {report && <Summary report={report} />}

            {!report && (
              <div className="glass-card flex items-start gap-3 p-4 text-sm text-foreground/85">
                <span className="text-primary"><EduIcon name="clock" size={22} /></span>
                <p>
                  The progress report for <b>{student.name}</b> hasn’t been added yet. Marks will appear below
                  once the school’s report card is entered.
                </p>
              </div>
            )}

            <p className="text-xs text-muted-foreground md:hidden">
              ↔ Swipe the table sideways to see every column. Test names stay in view.
            </p>

            {/* Report card */}
            <div
              className="overflow-hidden rounded-2xl shadow-xl"
              style={{ background: PAPER, color: INK, border: `2px solid ${INK}` }}
            >
              <div className="px-4 pt-5 text-center sm:px-6">
                <h3 className="font-display text-xl font-extrabold tracking-wide sm:text-3xl" style={{ color: INK }}>
                  {report?.school ?? "PROGRESS REPORT"}
                </h3>
                {report?.place && <p className="mt-1 text-xs font-semibold sm:text-sm">{report.place}</p>}
                {report?.contact && <p className="text-[11px] sm:text-xs">{report.contact}</p>}

                <div className="mt-3 flex items-center gap-3">
                  <span className="h-[3px] flex-1" style={{ background: INK }} />
                  <span
                    className="rounded-lg px-2.5 py-1 text-center text-xs font-extrabold tracking-wider min-[400px]:px-4 min-[400px]:text-sm sm:text-lg"
                    style={{ border: `2px solid ${INK}` }}
                  >
                    PROGRESS REPORT{report ? ` – ${report.academic_year}` : ""}
                  </span>
                  <span className="h-[3px] flex-1" style={{ background: INK }} />
                </div>
              </div>

              <div className="grid gap-1 px-4 py-4 text-sm font-semibold sm:px-6 sm:text-base">
                <p>
                  Name of The Student :{" "}
                  <span className="border-b-2 border-dotted px-2 font-bold" style={{ borderColor: INK, color: RED }}>
                    {student.name}
                  </span>
                </p>
                <p className="flex flex-wrap gap-x-8 gap-y-1">
                  <span>
                    STD :{" "}
                    <span className="font-bold" style={{ color: RED }}>
                      {report?.std ?? student.standard}
                    </span>
                  </span>
                  {report?.section && (
                    <span>
                      Section : <span className="font-bold" style={{ color: RED }}>{report.section}</span>
                    </span>
                  )}
                </p>
              </div>

              <div
                className="overflow-x-auto overscroll-x-contain"
                onScroll={(e) => setScrolled((e.currentTarget.scrollLeft ?? 0) > 8)}
                tabIndex={0}
                role="region"
                aria-label="Progress report table, scrollable"
              >
                <table
                  className="w-full min-w-[1020px] border-collapse text-sm"
                  style={{ borderColor: INK, color: INK }}
                >
                  <caption className="sr-only">Progress report of {student.name}</caption>
                  <thead>
                    <tr>
                      <th
                        className={`${th} sticky left-0 z-[2] w-24 ${scrolled ? "shadow-[4px_0_6px_-2px_rgba(0,0,0,0.25)]" : ""}`}
                        style={{ background: PAPER_DARK, borderColor: INK }}
                        scope="col"
                      >
                        No. of Tests
                      </th>
                      <th className={`${th} w-24`} style={{ borderColor: INK }} scope="col">Exam Date</th>
                      {SUBJECTS.map((s) => (
                        <th key={s.key} className={`${th} w-20`} style={{ borderColor: INK }} scope="col">
                          {s.label}
                          <div className="text-[11px] font-bold" style={{ color: RED }}>
                            {report?.max_marks ?? 100}
                          </div>
                        </th>
                      ))}
                      <th className={`${th} w-24`} style={{ borderColor: INK }} scope="col">
                        Total
                        <div className="text-[11px] font-bold" style={{ color: RED }}>500</div>
                      </th>
                      <th className={`${th} w-16`} style={{ borderColor: INK }} scope="col">Rank</th>
                      <th className={`${th} w-28`} style={{ borderColor: INK }} scope="col">Class Teacher Signature</th>
                      <th className={`${th} w-28`} style={{ borderColor: INK }} scope="col">Principal Signature</th>
                      <th className={`${th} w-28`} style={{ borderColor: INK }} scope="col">Parent Signature</th>
                    </tr>
                  </thead>
                  <tbody style={{ borderColor: INK }}>
                    {EXAMS.map((e) => (
                      <ExamRow key={e.key} label={e.label} rec={byKey.get(e.key)} />
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="px-4 py-3 text-[11px] sm:px-6">
                Comp. Science and Hindi show marks over their grade (e.g. 92 / A1). Total and Rank are as printed on
                the school’s report card.
              </p>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

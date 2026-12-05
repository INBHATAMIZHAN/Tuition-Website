import { EXAMS, SUBJECTS, autoTotal, blankExam, blankReport } from "@/lib/performance";
import type { ExamKey, ExamRecord, PerformanceReport, SubjectKey } from "@/lib/students";
import { Field, Toggle, btnDanger, btnGhost, btnPrimary, inputCls } from "./ui";

const numOrUndef = (v: string): number | undefined => {
  if (v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/**
 * Form editor for the "Overall Performance" report card: add, edit and remove exams,
 * enter marks per subject, total / rank and the three signatures.
 */
export function PerformanceEditor({
  value,
  onChange,
  defaultStd,
  defaultSchool,
}: {
  value: PerformanceReport | null;
  onChange: (next: PerformanceReport | null) => void;
  defaultStd: string;
  defaultSchool: string;
}) {
  if (!value) {
    return (
      <div className="rounded-2xl border border-dashed border-primary/40 p-6 text-center">
        <p className="text-sm text-muted-foreground">No progress report has been added for this student yet.</p>
        <button
          type="button"
          className={`${btnPrimary} mt-3`}
          onClick={() => {
            const digit = defaultStd.match(/^\d+/)?.[0];
            const std = digit ? (["", "I", "II", "III", "IV", "V"][Number(digit)] ?? "") : "";
            onChange({ ...blankReport(std), school: defaultSchool.startsWith("School not") ? "" : defaultSchool });
          }}
        >
          + Start a progress report
        </button>
      </div>
    );
  }

  const report = value;
  const set = (patch: Partial<PerformanceReport>) => onChange({ ...report, ...patch });
  const used = new Set(report.exams.map((e) => e.exam));
  const nextFree = EXAMS.find((e) => !used.has(e.key));

  const patchExam = (exam: ExamKey, fn: (e: ExamRecord) => ExamRecord) =>
    set({ exams: report.exams.map((e) => (e.exam === exam ? fn(e) : e)) });

  const orderIndex = (k: ExamKey) => EXAMS.findIndex((e) => e.key === k);
  const sorted = [...report.exams].sort((a, b) => orderIndex(a.exam) - orderIndex(b.exam));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="School name (printed on the card)" value={report.school} onChange={(v) => set({ school: v })} />
        <Field label="Place / address" value={report.place ?? ""} onChange={(v) => set({ place: v })} />
        <Field label="Contact line" value={report.contact ?? ""} onChange={(v) => set({ contact: v })} />
        <Field label="Academic year" value={report.academic_year} onChange={(v) => set({ academic_year: v })} placeholder="2026 - 2027" />
        <Field label="STD (as printed, e.g. V)" value={report.std} onChange={(v) => set({ std: v })} />
        <Field label="Section" value={report.section ?? ""} onChange={(v) => set({ section: v })} />
        <Field
          label="Maximum marks per subject"
          type="number"
          value={report.max_marks}
          onChange={(v) => set({ max_marks: numOrUndef(v) ?? 100 })}
        />
      </div>

      <div className="space-y-4">
        {sorted.length === 0 && <p className="text-sm text-muted-foreground">No exams yet — add the first one below.</p>}
        {sorted.map((rec) => (
          <ExamEditor
            key={rec.exam}
            rec={rec}
            maxMarks={report.max_marks}
            takenKeys={used}
            onChange={(fn) => patchExam(rec.exam, fn)}
            onRename={(to) =>
              set({ exams: report.exams.map((e) => (e.exam === rec.exam ? { ...e, exam: to } : e)) })
            }
            onDelete={() => {
              if (window.confirm(`Remove the ${EXAMS.find((e) => e.key === rec.exam)?.label} results?`)) {
                set({ exams: report.exams.filter((e) => e.exam !== rec.exam) });
              }
            }}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={btnGhost}
          disabled={!nextFree}
          onClick={() => nextFree && set({ exams: [...report.exams, blankExam(nextFree.key)] })}
        >
          + Add exam{nextFree ? ` (${nextFree.label})` : ""}
        </button>
        <button
          type="button"
          className={btnDanger}
          onClick={() => {
            if (window.confirm("Remove the whole progress report for this student?")) onChange(null);
          }}
        >
          Remove report
        </button>
      </div>
    </div>
  );
}

function ExamEditor({
  rec,
  maxMarks,
  takenKeys,
  onChange,
  onRename,
  onDelete,
}: {
  rec: ExamRecord;
  maxMarks: number;
  takenKeys: Set<ExamKey>;
  onChange: (fn: (e: ExamRecord) => ExamRecord) => void;
  onRename: (to: ExamKey) => void;
  onDelete: () => void;
}) {
  const setMark = (key: SubjectKey, patch: { marks?: number | null; grade?: string }) =>
    onChange((e) => {
      const prev = e.subjects[key] ?? { marks: null };
      const nextSubjects = { ...e.subjects, [key]: { ...prev, ...patch } };
      const next: ExamRecord = { ...e, subjects: nextSubjects };
      // Keep the total in step with the marks, unless the admin typed a custom total.
      const before = autoTotal(e, maxMarks);
      const isAuto = e.total === undefined || (e.total === before.total && e.total_max === before.total_max);
      return isAuto ? { ...next, ...autoTotal(next, maxMarks) } : next;
    });

  const num = (patchKey: "rank" | "rank_of" | "total" | "total_max") => (v: string) =>
    onChange((e) => ({ ...e, [patchKey]: numOrUndef(v) }));

  return (
    <fieldset className="space-y-3 rounded-2xl border border-border p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Exam</span>
          <select value={rec.exam} onChange={(e) => onRename(e.target.value as ExamKey)} className={`${inputCls} !mt-0 !w-auto`}>
            {EXAMS.map((x) => (
              <option key={x.key} value={x.key} disabled={x.key !== rec.exam && takenKeys.has(x.key)}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className={btnDanger} onClick={onDelete}>
          Delete exam
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Exam starts (as printed)" value={rec.date_from ?? ""} onChange={(v) => onChange((e) => ({ ...e, date_from: v }))} placeholder="25/7/26" />
        <Field label="Exam ends" value={rec.date_to ?? ""} onChange={(v) => onChange((e) => ({ ...e, date_to: v }))} placeholder="01/8/26" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SUBJECTS.map((s) => (
          <div key={s.key} className="space-y-1">
            <Field
              label={`${s.label} (${maxMarks})`}
              type="number"
              value={rec.subjects[s.key]?.marks ?? ""}
              onChange={(v) => setMark(s.key, { marks: numOrUndef(v) ?? null })}
            />
            {s.graded && (
              <input
                aria-label={`${s.label} grade`}
                placeholder="Grade (A1…)"
                value={rec.subjects[s.key]?.grade ?? ""}
                onChange={(e) => setMark(s.key, { grade: e.target.value })}
                className="w-full rounded-lg border border-border bg-input/60 px-3 py-1.5 text-xs"
              />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Total" type="number" value={rec.total ?? ""} onChange={num("total")} />
        <Field label="Total out of" type="number" value={rec.total_max ?? ""} onChange={num("total_max")} />
        <Field label="Rank" type="number" value={rec.rank ?? ""} onChange={num("rank")} />
        <Field label="Rank out of (students)" type="number" value={rec.rank_of ?? ""} onChange={num("rank_of")} />
      </div>
      <button
        type="button"
        className="text-xs text-primary underline"
        onClick={() => onChange((e) => ({ ...e, ...autoTotal(e, maxMarks) }))}
      >
        Recalculate total from the first five subjects
      </button>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Toggle label="Class teacher signed" checked={!!rec.class_teacher_signed} onChange={(v) => onChange((e) => ({ ...e, class_teacher_signed: v }))} />
        <Toggle label="Principal signed" checked={!!rec.principal_signed} onChange={(v) => onChange((e) => ({ ...e, principal_signed: v }))} />
        <Toggle label="Parent signed" checked={!!rec.parent_signed} onChange={(v) => onChange((e) => ({ ...e, parent_signed: v }))} />
      </div>
      {rec.class_teacher_signed && (
        <div className="max-w-xs">
          <Field label="Class teacher signature date" value={rec.class_teacher_date ?? ""} onChange={(v) => onChange((e) => ({ ...e, class_teacher_date: v }))} placeholder="10/8/26" />
        </div>
      )}
    </fieldset>
  );
}

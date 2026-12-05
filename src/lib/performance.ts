import type { ExamKey, ExamRecord, PerformanceReport, SubjectKey } from "@/lib/students";

/** Same column order and row names as the school's printed progress report. */
export const SUBJECTS: { key: SubjectKey; label: string; graded?: boolean }[] = [
  { key: "tamil", label: "Tamil" },
  { key: "english", label: "English" },
  { key: "maths", label: "Maths" },
  { key: "science", label: "Science" },
  { key: "social_science", label: "Social Science" },
  { key: "comp_science", label: "Comp. Science", graded: true },
  { key: "hindi", label: "Hindi", graded: true },
];

export const EXAMS: { key: ExamKey; label: string }[] = [
  { key: "mid1", label: "I Mid Term" },
  { key: "quarterly", label: "Quarterly" },
  { key: "mid2", label: "II Mid Term" },
  { key: "half_yearly", label: "Half Yearly" },
  { key: "mid3", label: "III Mid Term" },
  { key: "annual", label: "Annual" },
];

/** The printed report totals only the first five subjects (Comp. Science and Hindi are graded). */
export const TOTAL_SUBJECTS: SubjectKey[] = ["tamil", "english", "maths", "science", "social_science"];

export function autoTotal(exam: ExamRecord, maxMarks: number): { total?: number; total_max?: number } {
  const marks = TOTAL_SUBJECTS.map((k) => exam.subjects[k]?.marks).filter((m): m is number => typeof m === "number");
  if (marks.length === 0) return {};
  return { total: marks.reduce((a, b) => a + b, 0), total_max: TOTAL_SUBJECTS.length * maxMarks };
}

export function blankReport(std = ""): PerformanceReport {
  return {
    school: "",
    place: "",
    contact: "",
    academic_year: `${new Date().getFullYear()} - ${new Date().getFullYear() + 1}`,
    std,
    section: "",
    max_marks: 100,
    exams: [],
  };
}

export function blankExam(exam: ExamKey): ExamRecord {
  return { exam, subjects: {} };
}

import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { COLLECTIONS, firebase } from "@/lib/firebase";
import poorvapriyanPhoto from "@/assets/student-apoorvapriyan.png.asset.json";
import dhanyaPhoto from "@/assets/student-dhanya.png.asset.json";
import dharshanPhoto from "@/assets/student-dharshan.png.asset.json";
import harishPhoto from "@/assets/student-harish.png.asset.json";
import kirthikPhoto from "@/assets/student-kirthik.jpg.asset.json";
import lathikaPhoto from "@/assets/student-lathika.png.asset.json";
import sreeyashikaPhoto from "@/assets/student-sreeyashika.png.asset.json";
import vinothiniPhoto from "@/assets/student-vinothini.png.asset.json";


export type SubjectKey =
  | "tamil"
  | "english"
  | "maths"
  | "science"
  | "social_science"
  | "comp_science"
  | "hindi";

export type SubjectMark = { marks: number | null; grade?: string };

export type ExamKey = "mid1" | "quarterly" | "mid2" | "half_yearly" | "mid3" | "annual";

export type ExamRecord = {
  exam: ExamKey;
  date_from?: string;
  date_to?: string;
  subjects: Partial<Record<SubjectKey, SubjectMark>>;
  total?: number;
  total_max?: number;
  rank?: number;
  rank_of?: number;
  class_teacher_signed?: boolean;
  class_teacher_date?: string;
  principal_signed?: boolean;
  parent_signed?: boolean;
};

/** Progress report card, in the same layout as the school's printed report. */
export type PerformanceReport = {
  school: string;
  place?: string;
  contact?: string;
  academic_year: string;
  std: string;
  section?: string;
  max_marks: number;
  exams: ExamRecord[];
};

export type Student = {
  id: string;
  name: string;
  standard: string;
  school_name: string;
  photo_url: string | null;
  attendance_pct: number | null;
  strong_subjects: string[];
  weak_subjects: string[];
  recent_report: string | null;
  monthly_fee_amount: number;
  monthly_fee_status: string;
  fee_paid_at: string | null;
  sort_order?: number;
  performance?: PerformanceReport | null;
  /** Hidden students stay in the database but are not shown on the public tree. */
  hidden?: boolean;
  /** Where the profile hangs on the tree (desktop: % of picture, mobile: artwork px). */
  tree?: { d?: { x: number; y: number }; m?: { cx: number; cy: number } };
  /** Students created from the admin panel carry this marker. */
  managed?: boolean;
  admission_id?: string | null;
};

export const blankStudent = (id: string): Student => ({
  id,
  name: "",
  standard: "",
  school_name: "",
  photo_url: null,
  attendance_pct: null,
  strong_subjects: [],
  weak_subjects: [],
  recent_report: null,
  monthly_fee_amount: 250,
  monthly_fee_status: "pending",
  fee_paid_at: null,
  sort_order: 999,
  performance: null,
  hidden: false,
  managed: true,
});

const SEED: Student[] = [
  {
    id: "18f58110-e17d-4213-bc72-fef8daefcc41",
    name: "A.PoorvaPriyan",
    standard: "2nd Standard",
    school_name: "St. Marys School",
    photo_url: poorvapriyanPhoto.url,
    attendance_pct: 95,
    strong_subjects: ["Maths"],
    weak_subjects: ["Writing"],
    recent_report: "Excellent progress in Math Olympiad prep.",
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 1,
  },
  {
    id: "445dd0b6-159f-4432-bec7-94d28d4dc0a3",
    name: "Dhanya",
    standard: "5th Standard",
    school_name: "St. Marys School",
    photo_url: dhanyaPhoto.url,
    attendance_pct: 96,
    strong_subjects: ["English"],
    weak_subjects: ["Tamil"],
    recent_report: "All-rounder, exceptional student.",
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 2,
  },
  {
    id: "a0df848e-6cc3-4ba0-9eae-92f09dcac704",
    name: "Dharshan",
    standard: "Standard not provided",
    school_name: "School not provided",
    photo_url: dharshanPhoto.url,
    attendance_pct: null,
    strong_subjects: [],
    weak_subjects: [],
    recent_report: null,
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 3,
  },
  {
    id: "703eff75-367b-476a-a4ce-4769ed946869",
    name: "Harish",
    standard: "Standard not provided",
    school_name: "School not provided",
    photo_url: harishPhoto.url,
    attendance_pct: null,
    strong_subjects: [],
    weak_subjects: [],
    recent_report: null,
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 4,
  },
  {
    id: "f4e857f3-286f-4d7f-95bd-54c6639ac9ac",
    name: "Kirthik",
    standard: "Standard not provided",
    school_name: "School not provided",
    photo_url: kirthikPhoto.url,
    attendance_pct: null,
    strong_subjects: [],
    weak_subjects: [],
    recent_report: null,
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 5,
  },
  {
    id: "def9c7a7-d9a6-4fbe-a7d5-87c33bed2d89",
    name: "R.Lathika",
    standard: "5th Standard",
    school_name: "Kendriya Vidyalaya",
    photo_url: lathikaPhoto.url,
    attendance_pct: 88,
    strong_subjects: ["Tamil", "English"],
    weak_subjects: ["Maths"],
    recent_report: "Improving steadily in reading.",
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
        sort_order: 6,
    performance: {
      school: "JAYAM MATRIC. HR. SEC. SCHOOL",
      place: "Elampillai, Salem (Dt.) - 637 502",
      contact: "Cell: 98652 56716 · 94435 29507 · jayameducation5@gmail.com",
      academic_year: "2026 - 2027",
      std: "V",
      section: "A",
      max_marks: 100,
      exams: [
        {
          exam: "mid1",
          date_from: "25/7/26",
          date_to: "01/8/26",
          subjects: {
            tamil: { marks: 50 },
            english: { marks: 75 },
            maths: { marks: 90 },
            science: { marks: 57 },
            social_science: { marks: 62 },
            comp_science: { marks: 92, grade: "A1" },
            hindi: { marks: 75, grade: "B1" },
          },
          total: 334,
          total_max: 500,
          rank: 14,
          rank_of: 24,
          class_teacher_signed: true,
          class_teacher_date: "10/8/26",
          principal_signed: true,
          parent_signed: true,
        },
        {
          exam: "quarterly",
          date_from: "16/9/26",
          date_to: "24/9/26",
          subjects: {
            tamil: { marks: 58 },
            english: { marks: 61 },
            maths: { marks: 63 },
            science: { marks: 52 },
            social_science: { marks: 63 },
            comp_science: { marks: 43, grade: "C2" },
            hindi: { marks: 79, grade: "B1" },
          },
          total: 297,
          total_max: 500,
          rank: 13,
          class_teacher_signed: true,
          class_teacher_date: "8/10/26",
          principal_signed: true,
          parent_signed: true,
        },
      ],
    },
  },
  {
    id: "8f528b5c-9798-4811-b769-f76d0ca7605c",
    name: "R.SreeYashika",
    standard: "2nd Standard",
    school_name: "DAV Public School",
    photo_url: sreeyashikaPhoto.url,
    attendance_pct: 98,
    strong_subjects: ["All Subjects"],
    weak_subjects: ["Reading"],
    recent_report: "Top scorer in class this term.",
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 7,
  },
  {
    id: "fa436aef-345b-452c-86e4-b34ea44a249a",
    name: "Vinothini",
    standard: "Standard not provided",
    school_name: "School not provided",
    photo_url: vinothiniPhoto.url,
    attendance_pct: null,
    strong_subjects: [],
    weak_subjects: [],
    recent_report: null,
    monthly_fee_amount: 250,
    monthly_fee_status: "pending",
    fee_paid_at: null,
    sort_order: 8,
  },
];

const STUDENT_IDS = new Set(SEED.map((student) => student.id));
const SEED_BY_ID = new Map(SEED.map((student) => [student.id, student]));
const LEGACY_PHOTOS: Record<string, string> = {
  "18f58110-e17d-4213-bc72-fef8daefcc41":
    "/__l5e/assets-v1/e6085451-4a1c-4eb7-8e25-9550f487d225/poorvapriyan.png",
  "8f528b5c-9798-4811-b769-f76d0ca7605c":
    "/__l5e/assets-v1/35ff5402-0ef0-47b0-8b66-a55bfe5c4f54/sreeyashika.png",
  "def9c7a7-d9a6-4fbe-a7d5-87c33bed2d89":
    "/__l5e/assets-v1/df5c1557-c618-425f-a4e0-5e95cc934f66/lathika.png",
  "445dd0b6-159f-4432-bec7-94d28d4dc0a3":
    "/__l5e/assets-v1/5f4931b3-a271-4159-b76a-237bebf014ef/dhanya.png",
};

let rosterSetup: Promise<void> | null = null;

/**
 * Seeds the original roster exactly once (a flag document remembers it), so a
 * student deleted from the admin panel never comes back.
 */
async function ensureRoster(db: Firestore) {
  if (!rosterSetup) {
    rosterSetup = (async () => {
      const flagRef = doc(db, COLLECTIONS.site, "roster");
      const flag = await getDoc(flagRef).catch(() => null);
      if (flag?.exists()) return;

      const snap = await getDocs(collection(db, COLLECTIONS.students));
      const existing = new Map(snap.docs.map((studentDoc) => [studentDoc.id, studentDoc.data()]));
      const batch = writeBatch(db);
      let writeCount = 0;

      for (const student of SEED) {
        const saved = existing.get(student.id);
        const studentRef = doc(db, COLLECTIONS.students, student.id);
        if (!saved) {
          batch.set(studentRef, { ...student, created_at: serverTimestamp() });
          writeCount += 1;
          continue;
        }

        const legacyPhoto = LEGACY_PHOTOS[student.id];
        const updates: Record<string, unknown> = {};
        if (!saved.photo_url || (legacyPhoto && saved.photo_url === legacyPhoto)) {
          updates.photo_url = student.photo_url;
        }
        if (typeof saved.sort_order !== "number") updates.sort_order = student.sort_order;
        if (Object.keys(updates).length > 0) {
          batch.update(studentRef, updates);
          writeCount += 1;
        }
      }

      if (writeCount > 0) await batch.commit();
      await setDoc(flagRef, { seeded: true, at: serverTimestamp() }).catch(() => undefined);
    })().catch((error: unknown) => {
      rosterSetup = null;
      throw error;
    });
  }
  return rosterSetup;
}

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function parseTree(raw: any): Student["tree"] {
  if (!raw || typeof raw !== "object") return undefined;
  const out: NonNullable<Student["tree"]> = {};
  if (num(raw.d?.x) && num(raw.d?.y)) out.d = { x: raw.d.x, y: raw.d.y };
  if (num(raw.m?.cx) && num(raw.m?.cy)) out.m = { cx: raw.m.cx, cy: raw.m.cy };
  return out.d || out.m ? out : undefined;
}

function toStudent(id: string, data: any, fallback: Student): Student {
  const savedPhoto = typeof data?.photo_url === "string" ? data.photo_url : null;
  const legacyPhoto = LEGACY_PHOTOS[id];
  const photoUrl =
    !savedPhoto || (legacyPhoto && savedPhoto === legacyPhoto)
      ? fallback.photo_url
      : savedPhoto;
  const rawPaidAt = data?.fee_paid_at;
  const feePaidAt =
    typeof rawPaidAt === "string"
      ? rawPaidAt
      : typeof rawPaidAt?.toDate === "function"
        ? rawPaidAt.toDate().toISOString()
        : null;

  return {
    id,
    name: typeof data?.name === "string" ? data.name : fallback.name,
    standard: typeof data?.standard === "string" ? data.standard : fallback.standard,
    school_name: typeof data?.school_name === "string" ? data.school_name : fallback.school_name,
    photo_url: photoUrl,
    attendance_pct:
      typeof data?.attendance_pct === "number"
        ? data.attendance_pct
        : data?.attendance_pct === null
          ? null
          : fallback.attendance_pct,
    strong_subjects: Array.isArray(data?.strong_subjects)
      ? data.strong_subjects
      : fallback.strong_subjects,
    weak_subjects: Array.isArray(data?.weak_subjects)
      ? data.weak_subjects
      : fallback.weak_subjects,
    recent_report:
      typeof data?.recent_report === "string"
        ? data.recent_report
        : data?.recent_report === null
          ? null
          : fallback.recent_report,
    monthly_fee_amount: Number(data?.monthly_fee_amount ?? fallback.monthly_fee_amount),
    monthly_fee_status:
      typeof data?.monthly_fee_status === "string"
        ? data.monthly_fee_status
        : fallback.monthly_fee_status,
    fee_paid_at: feePaidAt,
    sort_order: Number(data?.sort_order ?? fallback.sort_order ?? 999),
    // An explicit null means the admin removed the report; only a missing field falls back to the seed.
    performance:
      data && "performance" in data
        ? ((data.performance as PerformanceReport | null | undefined) ?? null)
        : (fallback.performance ?? null),
    hidden: data?.hidden === true,
    tree: parseTree(data?.tree),
    managed: data?.managed === true,
    admission_id: typeof data?.admission_id === "string" ? data.admission_id : null,
  };
}

function rosterFromDocs(docs: Array<{ id: string; data: () => any }>): Student[] {
  // Original students always count; others only when they were created from the admin panel
  // (this keeps stray documents from older versions of the app off the tree).
  const students = docs
    .filter((d) => STUDENT_IDS.has(d.id) || d.data()?.managed === true)
    .map((d) => toStudent(d.id, d.data(), SEED_BY_ID.get(d.id) ?? blankStudent(d.id)));
  return (students.length > 0 ? students : [...SEED]).sort(byOrder);
}

const byOrder = (a: Student, b: Student) =>
  (a.sort_order ?? 999) - (b.sort_order ?? 999) || a.name.localeCompare(b.name);

export async function fetchStudents(): Promise<Student[]> {
  try {
    const { db } = await firebase();
    await ensureRoster(db).catch(() => undefined);
    const snap = await getDocs(collection(db, COLLECTIONS.students));
    return rosterFromDocs(snap.docs);
  } catch {
    return [...SEED].sort(byOrder);
  }
}

export async function fetchStudent(id: string): Promise<Student | null> {
  const seed = SEED_BY_ID.get(id);

  try {
    const { db } = await firebase();
    await ensureRoster(db).catch(() => undefined);
    const snap = await getDoc(doc(db, COLLECTIONS.students, id));
    if (!snap.exists()) return null;
    if (!seed && snap.data()?.managed !== true) return null;
    return toStudent(id, snap.data(), seed ?? blankStudent(id));
  } catch {
    return seed ?? null;
  }
}

/** Live updates from Firebase replace the displayed roster values across browsers. */
export function subscribeStudents(cb: (students: Student[]) => void) {
  let stop: (() => void) | undefined;
  let cancelled = false;
  void firebase()
    .then(({ db }) => {
      if (cancelled) return;
      void ensureRoster(db).catch(() => undefined);
      stop = onSnapshot(
        collection(db, COLLECTIONS.students),
        (snap) => cb(rosterFromDocs(snap.docs)),
        () => cb([...SEED].sort(byOrder)),
      );
    })
    .catch(() => {
      if (!cancelled) cb([...SEED].sort(byOrder));
    });

  return () => {
    cancelled = true;
    stop?.();
  };
}

export function subscribeStudent(id: string, cb: (student: Student | null) => void) {
  const seed = SEED_BY_ID.get(id);

  let stop: (() => void) | undefined;
  let cancelled = false;
  void firebase()
    .then(({ db }) => {
      if (cancelled) return;
      void ensureRoster(db).catch(() => undefined);
      stop = onSnapshot(
        doc(db, COLLECTIONS.students, id),
        (snap) => {
          if (!snap.exists()) return cb(null);
          if (!seed && snap.data()?.managed !== true) return cb(null);
          cb(toStudent(id, snap.data(), seed ?? blankStudent(id)));
        },
        () => cb(seed ?? null),
      );
    })
    .catch(() => {
      if (!cancelled) cb(seed ?? null);
    });

  return () => {
    cancelled = true;
    stop?.();
  };
}

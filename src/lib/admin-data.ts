import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { signInWithCustomToken, signOut } from "firebase/auth";
import { adminFirebaseToken } from "@/lib/admin-auth.functions";
import { COLLECTIONS, firebase } from "@/lib/firebase";
import type { Student } from "@/lib/students";
import { desktopPos, freeDesktopSpot, freeMobileSpot, mobileCentre } from "@/lib/tree-layout";

/** Firestore rejects `undefined`; this drops it (and keeps nulls). */
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function describeError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/permission|insufficient/i.test(msg)) {
    return "Permission denied by Firestore/Storage rules — see ADMIN_SETUP.md (“Firebase rules”).";
  }
  return msg;
}

/* ------------------------- Firebase admin sign-in ------------------------- */

/**
 * If a service account is configured on the server, signs this browser in to Firebase as the
 * admin so locked-down rules allow it. Without one this does nothing (open-rules mode).
 */
export async function connectAdminFirebase(): Promise<boolean> {
  const { auth, db } = await firebase();
  if (!auth.currentUser) {
    const { token } = await adminFirebaseToken();
    if (!token) return false;
    await signInWithCustomToken(auth, token);
  }
  // Remember that the original roster was seeded, so deleted students never come back.
  await setDoc(doc(db, COLLECTIONS.site, "roster"), { seeded: true }, { merge: true }).catch(() => undefined);
  return true;
}

export async function disconnectAdminFirebase() {
  const { auth } = await firebase();
  await signOut(auth).catch(() => undefined);
}

/* ------------------------------ Students ------------------------------ */

export type StudentFields = Pick<
  Student,
  | "name"
  | "standard"
  | "school_name"
  | "photo_url"
  | "attendance_pct"
  | "strong_subjects"
  | "weak_subjects"
  | "recent_report"
  | "monthly_fee_amount"
  | "monthly_fee_status"
  | "fee_paid_at"
  | "hidden"
  | "performance"
>;

export async function adminSaveStudent(id: string, fields: Partial<StudentFields>) {
  const { db } = await firebase();
  await setDoc(doc(db, COLLECTIONS.students, id), clean(fields), { merge: true });
}

/** Adds a brand-new student and hangs them on the first free hook of both tree layouts. */
export async function adminCreateStudent(
  fields: StudentFields,
  existing: Student[],
  extra: { admission_id?: string | null } = {},
): Promise<string> {
  const { db } = await firebase();
  const id = crypto.randomUUID();
  const order = existing.reduce((m, s) => Math.max(m, s.sort_order ?? 0), 0) + 1;
  const d = freeDesktopSpot(existing.map((s, i) => desktopPos(s, i)));
  const m = freeMobileSpot(existing.map((s, i) => mobileCentre(s, i)));
  await setDoc(doc(db, COLLECTIONS.students, id), {
    ...clean(fields),
    sort_order: order,
    tree: { d, m },
    managed: true,
    admission_id: extra.admission_id ?? null,
    created_at: serverTimestamp(),
  });
  return id;
}

export async function adminDeleteStudent(id: string) {
  const { db } = await firebase();
  await deleteDoc(doc(db, COLLECTIONS.students, id));
}

export async function adminSaveOrder(orderedIds: string[]) {
  const { db } = await firebase();
  const batch = writeBatch(db);
  orderedIds.forEach((id, i) => {
    batch.set(doc(db, COLLECTIONS.students, id), { sort_order: i + 1 }, { merge: true });
  });
  await batch.commit();
}

export type LayoutMap = Record<string, { d: { x: number; y: number }; m: { cx: number; cy: number } }>;

export async function adminSaveLayout(layout: LayoutMap) {
  const { db } = await firebase();
  const batch = writeBatch(db);
  for (const [id, tree] of Object.entries(layout)) {
    batch.set(doc(db, COLLECTIONS.students, id), { tree: clean(tree) }, { merge: true });
  }
  await batch.commit();
}

/* ----------------------------- Admissions ----------------------------- */

export type Admission = {
  id: string;
  student_name: string;
  standard: string;
  school_name: string;
  parent_mobile: string;
  payment_date: string;
  payment_time: string;
  transaction_id: string;
  advance_amount: number;
  payment_screenshot_url: string | null;
  student_photo_url: string | null;
  status: string; // pending_verification | verified | enrolled | rejected
  student_id: string | null;
  created_ms: number;
};

export function subscribeAdmissions(cb: (rows: Admission[]) => void, onError?: (e: unknown) => void) {
  let stop: (() => void) | undefined;
  let cancelled = false;
  void firebase()
    .then(({ db }) => {
      if (cancelled) return;
      stop = onSnapshot(
        collection(db, COLLECTIONS.admissions),
        (snap) => {
          const rows = snap.docs.map((d) => {
            const x = d.data() as Record<string, any>;
            const ts = x.created_at;
            const created_ms = typeof ts?.toMillis === "function" ? ts.toMillis() : 0;
            const s = (v: unknown) => (typeof v === "string" ? v : "");
            return {
              id: d.id,
              student_name: s(x.student_name),
              standard: s(x.standard),
              school_name: s(x.school_name),
              parent_mobile: s(x.parent_mobile),
              payment_date: s(x.payment_date),
              payment_time: s(x.payment_time),
              transaction_id: s(x.transaction_id),
              advance_amount: Number(x.advance_amount ?? 200),
              payment_screenshot_url: s(x.payment_screenshot_url) || null,
              student_photo_url: s(x.student_photo_url) || null,
              status: s(x.status) || "pending_verification",
              student_id: s(x.student_id) || null,
              created_ms,
            } satisfies Admission;
          });
          rows.sort((a, b) => b.created_ms - a.created_ms);
          cb(rows);
        },
        (e) => onError?.(e),
      );
    })
    .catch((e) => onError?.(e));
  return () => {
    cancelled = true;
    stop?.();
  };
}

export type AdmissionPatch = Partial<
  Pick<
    Admission,
    | "status"
    | "student_id"
    | "student_name"
    | "standard"
    | "school_name"
    | "parent_mobile"
    | "payment_date"
    | "payment_time"
    | "transaction_id"
    | "advance_amount"
    | "student_photo_url"
    | "payment_screenshot_url"
  >
>;

export async function adminUpdateAdmission(id: string, patch: AdmissionPatch) {
  const { db } = await firebase();
  await updateDoc(doc(db, COLLECTIONS.admissions, id), clean(patch));
}

export async function adminDeleteAdmission(id: string) {
  const { db } = await firebase();
  await deleteDoc(doc(db, COLLECTIONS.admissions, id));
}

/* ----------------------------- Fee records ----------------------------- */

export type PaymentStatus = "completed" | "pending";
export type PaymentMethod = "upi_app" | "cash" | "bank" | "other";

export type Payment = {
  id: string;
  student_id: string;
  amount: number;
  /** The month the fee is for, "YYYY-MM" (empty for records made by parents before this field existed). */
  month: string;
  payment_date: string;
  payment_time: string;
  method: PaymentMethod | string;
  transaction_id: string;
  note: string;
  status: PaymentStatus | string;
  screenshot_url: string | null;
  created_ms: number;
};

export type PaymentFields = Pick<
  Payment,
  "amount" | "month" | "payment_date" | "payment_time" | "method" | "transaction_id" | "note" | "status"
>;

/** Live list of one student's fee records, newest first. */
export function subscribePayments(studentId: string, cb: (rows: Payment[]) => void, onError?: (e: unknown) => void) {
  let stop: (() => void) | undefined;
  let cancelled = false;
  void firebase()
    .then(({ db }) => {
      if (cancelled) return;
      // A single equality filter needs no composite index; sorting happens here.
      stop = onSnapshot(
        query(collection(db, COLLECTIONS.payments), where("student_id", "==", studentId)),
        (snap) => {
          const s = (v: unknown) => (typeof v === "string" ? v : "");
          const rows = snap.docs.map((d) => {
            const x = d.data() as Record<string, any>;
            const ts = x.created_at;
            return {
              id: d.id,
              student_id: s(x.student_id),
              amount: Number(x.amount ?? 0),
              month: s(x.month),
              payment_date: s(x.payment_date),
              payment_time: s(x.payment_time),
              method: s(x.method) || "upi_app",
              transaction_id: s(x.transaction_id),
              note: s(x.note),
              status: s(x.status) || "completed",
              screenshot_url: s(x.screenshot_url) || null,
              created_ms: typeof ts?.toMillis === "function" ? ts.toMillis() : 0,
            } satisfies Payment;
          });
          rows.sort(
            (a, b) =>
              `${b.payment_date} ${b.payment_time}`.localeCompare(`${a.payment_date} ${a.payment_time}`) ||
              b.created_ms - a.created_ms,
          );
          cb(rows);
        },
        (e) => onError?.(e),
      );
    })
    .catch((e) => onError?.(e));
  return () => {
    cancelled = true;
    stop?.();
  };
}

export async function adminAddPayment(student: Pick<Student, "id" | "name">, fields: PaymentFields) {
  const { db } = await firebase();
  await addDoc(collection(db, COLLECTIONS.payments), {
    ...clean(fields),
    student_id: student.id,
    student_name: student.name,
    screenshot_url: null,
    created_at: serverTimestamp(),
  });
}

export async function adminUpdatePayment(id: string, fields: Partial<PaymentFields>) {
  const { db } = await firebase();
  await updateDoc(doc(db, COLLECTIONS.payments, id), clean(fields));
}

export async function adminVerifyPayment(studentId: string, paymentId: string, verifiedAt: string) {
  const { db } = await firebase();
  const batch = writeBatch(db);
  batch.update(doc(db, COLLECTIONS.payments, paymentId), { status: "completed" });
  batch.update(doc(db, COLLECTIONS.students, studentId), {
    monthly_fee_status: "paid",
    fee_paid_at: verifiedAt,
  });
  await batch.commit();
}

export async function adminDeletePayment(id: string) {
  const { db } = await firebase();
  await deleteDoc(doc(db, COLLECTIONS.payments, id));
}

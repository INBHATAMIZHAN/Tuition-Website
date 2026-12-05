import { addDoc, collection, doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { COLLECTIONS, firebase } from "@/lib/firebase";

/** Uploads a payment screenshot to Firebase Storage and returns its public URL. */
export async function uploadScreenshot(prefix: "payments" | "admissions", file: File) {
  const { storage } = await firebase();
  const ext = (file.name.split(".").pop() ?? "png").replace(/[^a-zA-Z0-9]/g, "") || "png";
  const path = `${prefix}/${crypto.randomUUID()}.${ext.toLowerCase()}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type || "image/png" });
  return { path, url: await getDownloadURL(fileRef) };
}

/** Uploads a (compressed) photo — student portraits, site images — and returns its public URL. */
export async function uploadImage(
  folder: "students" | "site" | "admissions",
  file: File,
  maxDim = 1200,
) {
  const { compressImage } = await import("@/lib/image");
  const small = await compressImage(file, maxDim);
  const { storage } = await firebase();
  const ext = (small.name.split(".").pop() ?? "jpg").replace(/[^a-zA-Z0-9]/g, "") || "jpg";
  const name = `${folder === "admissions" ? "photo-" : ""}${crypto.randomUUID()}.${ext.toLowerCase()}`;
  const path = `${folder}/${name}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, small, { contentType: small.type || "image/jpeg" });
  return { path, url: await getDownloadURL(fileRef) };
}

export async function submitPayment(input: {
  studentId: string;
  paymentDate: string;
  paymentTime: string;
  transactionId?: string;
}) {
  const { db } = await firebase();
  const studentRef = doc(db, COLLECTIONS.students, input.studentId);
  const studentSnap = await getDoc(studentRef);
  if (!studentSnap.exists()) throw new Error("Student not found");
  const amount = Number(studentSnap.data()?.monthly_fee_amount ?? 250);
  const paymentRef = doc(collection(db, COLLECTIONS.payments));
  const batch = writeBatch(db);

  batch.set(paymentRef, {
    student_id: input.studentId,
    student_name: studentSnap.data()?.name ?? "",
    amount,
    screenshot_url: null,
    month: input.paymentDate.slice(0, 7),
    payment_date: input.paymentDate,
    payment_time: input.paymentTime,
    transaction_id: input.transactionId ?? null,
    method: "upi_app",
    status: "pending",
    created_at: serverTimestamp(),
  });

  batch.update(studentRef, {
    monthly_fee_status: "pending_verification",
    fee_paid_at: null,
  });
  await batch.commit();
}

export async function submitAdmission(input: {
  student_name: string;
  standard: string;
  school_name: string;
  parent_mobile: string;
  payment_date: string;
  payment_time: string;
  transaction_id?: string;
  screenshotUrl: string;
  studentPhotoUrl?: string;
  advanceAmount?: number;
}) {
  const { db } = await firebase();
  const { screenshotUrl, studentPhotoUrl, advanceAmount, ...fields } = input;
  await addDoc(collection(db, COLLECTIONS.admissions), {
    ...fields,
    transaction_id: fields.transaction_id ?? "",
    advance_amount: advanceAmount ?? 200,
    payment_method: "upi_app",
    payment_screenshot_url: screenshotUrl,
    student_photo_url: studentPhotoUrl ?? null,
    status: "pending_verification",
    created_at: serverTimestamp(),
  });
}

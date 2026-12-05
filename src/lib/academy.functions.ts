import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Columns that are safe to expose publicly (no parent mobile numbers / PII)
const PUBLIC_STUDENT_COLUMNS =
  "id,name,standard,school_name,photo_url,attendance_pct,strong_subjects,weak_subjects,recent_report,monthly_fee_amount,monthly_fee_status,fee_paid_at";

const BUCKET = "payment-screenshots";

export const listStudents = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("students")
    .select(PUBLIC_STUDENT_COLUMNS)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getStudent = createServerFn({ method: "GET" })
  .validator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("students")
      .select(PUBLIC_STUDENT_COLUMNS)
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row ?? null;
  });

/** Issues a one-time signed upload URL so screenshots never require public bucket policies. */
export const createScreenshotUploadUrl = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        prefix: z.enum(["payments", "admissions"]),
        ext: z
          .string()
          .regex(/^[a-zA-Z0-9]{1,5}$/)
          .default("png"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `${data.prefix}/${crypto.randomUUID()}.${data.ext.toLowerCase()}`;
    const { data: signed, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUploadUrl(path);
    if (error) throw new Error(error.message);
    return { path, token: signed.token };
  });

const paymentSchema = z.object({
  studentId: z.string().uuid(),
  path: z.string().max(200),
  paymentDate: z.string().min(1).max(20),
  paymentTime: z.string().min(1).max(20),
  transactionId: z.string().trim().min(4).max(60),
});

export const submitPayment = createServerFn({ method: "POST" })
  .validator((d) => paymentSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Amount is taken from the server-side student record, never from the client
    const { data: student, error: sErr } = await supabaseAdmin
      .from("students")
      .select("id,monthly_fee_amount")
      .eq("id", data.studentId)
      .maybeSingle();
    if (sErr) throw new Error(sErr.message);
    if (!student) throw new Error("Student not found");

    const { error } = await supabaseAdmin.from("payments").insert({
      student_id: student.id,
      amount: student.monthly_fee_amount,
      screenshot_url: data.path,
      payment_date: data.paymentDate,
      payment_time: data.paymentTime,
      transaction_id: data.transactionId,
      status: "completed",
    });
    if (error) throw new Error(error.message);

    await supabaseAdmin
      .from("students")
      .update({ monthly_fee_status: "paid", fee_paid_at: new Date().toISOString() })
      .eq("id", student.id);

    return { ok: true };
  });

const admissionSchema = z.object({
  student_name: z.string().trim().min(2).max(80),
  standard: z.string().trim().min(1).max(30),
  school_name: z.string().trim().min(2).max(120),
  parent_mobile: z.string().trim().min(6).max(20),
  path: z.string().max(200),
});

export const submitAdmission = createServerFn({ method: "POST" })
  .validator((d) => admissionSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { path, ...fields } = data;
    const { error } = await supabaseAdmin.from("admissions").insert({
      ...fields,
      advance_amount: 200,
      payment_screenshot_url: path,
      status: "pending_verification",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

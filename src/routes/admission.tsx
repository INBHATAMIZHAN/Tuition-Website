import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { submitAdmission, uploadImage, uploadScreenshot } from "@/lib/academy";
import { KnowledgeBackground } from "@/components/KnowledgeBackground";
import { Nav } from "@/components/Nav";
import { toast } from "sonner";
import gateImg from "@/assets/school-gate.jpg";
import teacherAsset from "@/assets/teacher-inbhatamizhan.png.asset.json";
import { UpiPayPanel } from "@/components/UpiPayPanel";
import { mediaUrl } from "@/lib/media";
import { useSiteContent } from "@/lib/site";

export const Route = createFileRoute("/admission")({
  head: () => ({
    meta: [
      { title: "New Joining — Inba Academy" },
      {
        name: "description",
        content:
          "Join Inba Academy. A warm welcome from our teacher, plus a simple admission form for new students.",
      },
      { property: "og:title", content: "New Joining — Inba Academy" },
      { property: "og:description", content: "Register your child at Inba Academy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admission,
});

const schema = z.object({
  student_name: z.string().trim().min(2, "Name too short").max(80),
  standard: z.string().min(1, "Select a standard"),
  school_name: z.string().trim().min(2).max(120),
  parent_mobile: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{7,20}$/, "Invalid mobile"),
  payment_date: z.string().min(1, "Please complete the payment first"),
  payment_time: z.string().min(1, "Please complete the payment first"),
  transaction_id: z.string().trim().max(60).optional(),
});

function Admission() {
  const nav = useNavigate();
  const { joining } = useSiteContent();
  const [form, setForm] = useState({
    student_name: "",
    standard: "",
    school_name: "",
    parent_mobile: "",
    payment_date: "",
    payment_time: "",
    transaction_id: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const photoPreview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  const [submitting, setSubmitting] = useState(false);

  const advance = joining.advanceAmount;
  const paid = Boolean(form.payment_date);

  function markPaid() {
    const now = new Date();
    setForm((f) => ({
      ...f,
      payment_date: now.toISOString().slice(0, 10),
      payment_time: now.toTimeString().slice(0, 5),
    }));
    toast.success("Payment noted. Upload the screenshot and submit the form for verification.");
  }

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    if (!file) {
      toast.error("Please upload the payment screenshot.");
      return;
    }
    setSubmitting(true);
    try {
      const screenshot = await uploadScreenshot("admissions", file);
      const studentPhoto = photo ? await uploadImage("admissions", photo, 900) : null;
      await submitAdmission({
        ...parsed.data,
        screenshotUrl: screenshot.url,
        studentPhotoUrl: studentPhoto?.url,
        advanceAmount: advance,
      });
      nav({ to: "/admission/success" });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-dvh">
      <KnowledgeBackground variant="sky" />
      <Nav />

      <main className="relative z-10 pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 max-w-6xl mx-auto">
        {/* Gate hero */}
        <div className="relative rounded-3xl overflow-hidden glass-card mb-6 sm:mb-10">
          <img
            src={mediaUrl(joining.heroImage) ?? gateImg}
            alt="Academy gate opening"
            width={1920}
            height={1200}
            className="w-full h-[170px] sm:h-[340px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-center">
            <h1 className="font-display text-2xl min-[380px]:text-3xl sm:text-5xl font-bold text-gold-glow">
              {joining.heroTitle}
            </h1>
          </div>
        </div>

        <div className="grid md:grid-cols-[320px_1fr] gap-5 sm:gap-8">
          {/* Teacher welcome */}
          <div className="glass-card p-4 sm:p-6 grid grid-cols-[110px_1fr] items-center gap-4 md:flex md:flex-col md:items-center text-center relative overflow-hidden md:self-start">
            <div className="glass-gold rounded-2xl px-4 py-3 mb-4 relative order-2 md:order-1 col-start-2 row-start-1 md:col-auto md:row-auto">
              <p className="font-display text-sm">
                {joining.welcomeMessage}
              </p>
              <span
                className="absolute -bottom-2 left-8 w-4 h-4 rotate-45"
                style={{ background: "oklch(0.82 0.17 85 / 0.15)" }}
              />
            </div>
            <img
              src={mediaUrl(joining.teacherImage) ?? mediaUrl(teacherAsset.url)}
              alt={`Teacher ${joining.teacherName} welcoming new students`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="order-1 md:order-2 col-start-1 row-start-1 row-span-2 w-full max-w-[110px] md:max-w-[260px] rounded-2xl object-cover"
              style={{ filter: "drop-shadow(0 20px 40px oklch(0 0 0 / 0.4))" }}
            />
            <p className="order-3 col-start-2 row-start-2 md:col-auto md:row-auto font-display text-lg md:mt-3 text-left md:text-center">{joining.teacherName} <span className="block text-xs font-sans text-muted-foreground">{joining.teacherRole}</span></p>
            

          </div>

          {/* Form */}
          <form onSubmit={submit} className="glass-card p-4 min-[380px]:p-5 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl text-gold-glow">{joining.formTitle}</h2>
              <p className="text-sm text-muted-foreground">
                {joining.formIntro.replace(/\{amount\}/g, String(advance))}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Student Name" autoComplete="name" value={form.student_name} onChange={(v) => set("student_name", v)} />
              <label className="block">
                <span className="text-sm text-muted-foreground">Standard</span>
                <select
                  value={form.standard}
                  onChange={(e) => set("standard", e.target.value)}
                  className="mt-1 w-full rounded-xl bg-input/60 border border-border px-3 py-2.5"
                >
                  <option value="">Select…</option>
                  {["1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard"].map(
                    (s) => (
                      <option key={s}>{s}</option>
                    ),
                  )}
                </select>
              </label>
              <Field label="School Name" value={form.school_name} onChange={(v) => set("school_name", v)} />
              <Field
                label="Parent Mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.parent_mobile}
                onChange={(v) => set("parent_mobile", v)}
                placeholder="+91 98765 43210"
              />
            </div>

            {/* Student photo — shown on the Tree of Knowledge once admitted */}
            <label className="block">
              <span className="text-sm text-muted-foreground">Student Photo (shown on the Tree of Knowledge)</span>
              <div className="mt-1 flex items-center gap-4 rounded-2xl border-2 border-dashed border-primary/40 p-4 hover:bg-primary/5 transition">
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Student preview"
                    className="h-16 w-16 shrink-0 rounded-full border-2 border-primary object-cover object-top"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                    className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-primary-foreground file:cursor-pointer"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">A clear face photo works best. You can skip this and add it later.</p>
                </div>
              </div>
            </label>

            {/* Advance Payment */}
            <div className="glass-gold rounded-2xl p-4 sm:p-5">
              <h3 className="font-display text-lg text-center mb-4">{joining.paymentTitle}</h3>
              {paid ? (
                <div className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-center">
                  <p className="font-semibold text-primary">Payment awaiting verification</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Upload the payment screenshot and submit the form. An administrator will verify the payment.
                  </p>
                </div>
              ) : (
                <UpiPayPanel
                  amount={advance}
                  note="Inba Academy new joining advance"
                  onConfirmPaid={markPaid}
                  confirmLabel="I've paid — continue"
                  verificationNote="Your payment will be verified after you submit this form and screenshot."
                />
              )}
            </div>

            <label className="block">
              <span className="text-sm text-muted-foreground">Payment Screenshot</span>
              <div className="mt-1 rounded-2xl border-2 border-dashed border-primary/40 p-4 text-center hover:bg-primary/5 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-primary-foreground file:cursor-pointer"
                />
                {file && <p className="mt-2 text-xs text-primary">✓ {file.name}</p>}
              </div>
            </label>

            <Field
              label="Transaction ID (optional)"
              value={form.transaction_id}
              onChange={(v) => set("transaction_id", v)}
              placeholder="UPI reference number"
            />

            <button disabled={submitting} className="btn-knowledge w-full text-base sm:text-lg disabled:opacity-60">
              {submitting ? "Sending…" : joining.submitButton}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "tel" | "numeric";
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className="mt-1 w-full rounded-xl bg-input/60 border border-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary"
      />
    </label>
  );
}

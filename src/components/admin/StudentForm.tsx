import { useState } from "react";
import { toast } from "sonner";
import { adminCreateStudent, adminSaveStudent, describeError, type StudentFields } from "@/lib/admin-data";
import type { PerformanceReport, Student } from "@/lib/students";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FeeRecords } from "./FeeRecords";
import { PerformanceEditor } from "./PerformanceEditor";
import { Field, ImageField, TextArea, Toggle, btnGhost, btnPrimary, inputCls } from "./ui";

const list = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/** Add or edit one student profile. */
export function StudentForm({
  student,
  prefill,
  existing,
  admissionId,
  onDone,
  onCancel,
}: {
  student: Student | null;
  prefill?: Partial<StudentFields>;
  existing: Student[];
  admissionId?: string;
  onDone: (id: string) => void;
  onCancel: () => void;
}) {
  const base = student;
  const [name, setName] = useState(base?.name ?? prefill?.name ?? "");
  const [standard, setStandard] = useState(base?.standard ?? prefill?.standard ?? "");
  const [school, setSchool] = useState(base?.school_name ?? prefill?.school_name ?? "");
  const [photo, setPhoto] = useState(base?.photo_url ?? prefill?.photo_url ?? "");
  const [attendance, setAttendance] = useState(base?.attendance_pct != null ? String(base.attendance_pct) : "");
  const [strong, setStrong] = useState((base?.strong_subjects ?? []).join(", "));
  const [weak, setWeak] = useState((base?.weak_subjects ?? []).join(", "));
  const [report, setReport] = useState(base?.recent_report ?? "");
  const [fee, setFee] = useState(String(base?.monthly_fee_amount ?? 250));
  const [feeStatus, setFeeStatus] = useState(base?.monthly_fee_status ?? "pending");
  const [hidden, setHidden] = useState(base?.hidden ?? false);
  const [feePaidAt, setFeePaidAt] = useState<string | null>(base?.fee_paid_at ?? null);
  const [performance, setPerformance] = useState<PerformanceReport | null>(base?.performance ?? null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (name.trim().length < 2) return toast.error("Please enter the student's name.");
    const att = attendance.trim() === "" ? null : Number(attendance);
    if (att !== null && (!Number.isFinite(att) || att < 0 || att > 100)) return toast.error("Attendance must be 0–100.");
    const amount = Number(fee);
    if (!Number.isFinite(amount) || amount < 0) return toast.error("Monthly fee must be a number.");

    const fields: StudentFields = {
      name: name.trim(),
      standard: standard.trim() || "Standard not provided",
      school_name: school.trim() || "School not provided",
      photo_url: photo.trim() || null,
      attendance_pct: att,
      strong_subjects: list(strong),
      weak_subjects: list(weak),
      recent_report: report.trim() || null,
      monthly_fee_amount: amount,
      monthly_fee_status: feeStatus,
      fee_paid_at: feeStatus === "paid" ? (feePaidAt ?? new Date().toISOString()) : null,
      hidden,
      performance,
    };

    setSaving(true);
    try {
      if (base) {
        await adminSaveStudent(base.id, fields);
        toast.success("Profile updated");
        onDone(base.id);
      } else {
        const id = await adminCreateStudent(fields, existing, { admission_id: admissionId ?? null });
        toast.success("Student added to the tree");
        onDone(id);
      }
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="profile">
        <TabsList className="!h-auto w-full flex-wrap gap-1 !bg-transparent p-0">
          {[
            ["profile", "Profile"],
            ["performance", "Performance table"],
            ["fees", "Fee records"],
          ].map(([v, label]) => (
            <TabsTrigger
              key={v}
              value={v}
              className="!rounded-full border border-primary/40 !px-4 !py-2 data-[state=active]:!bg-primary data-[state=active]:!text-primary-foreground"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="profile" className="space-y-4 pt-4">
          <ImageField label="Profile photo" value={photo} onChange={setPhoto} folder="students" round maxDim={900} hint="Shown inside the golden ring on the tree and on the profile page." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Student name" value={name} onChange={setName} />
            <label className="block">
              <span className="text-sm text-muted-foreground">Standard</span>
              <select value={standard} onChange={(e) => setStandard(e.target.value)} className={inputCls}>
                <option value="">Select…</option>
                {["1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
                {standard && !/^[1-5](st|nd|rd|th) Standard$/.test(standard) && <option>{standard}</option>}
              </select>
            </label>
            <Field label="School name" value={school} onChange={setSchool} />
            <Field label="Attendance %" type="number" value={attendance} onChange={setAttendance} placeholder="leave empty if unknown" />
            <Field label="Strong subjects" value={strong} onChange={setStrong} hint="Separate with commas" />
            <Field label="Needs focus" value={weak} onChange={setWeak} hint="Separate with commas" />
          </div>
          <TextArea label="Recent report / teacher's note" rows={2} value={report} onChange={setReport} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Monthly fee (₹)" type="number" value={fee} onChange={setFee} />
            <label className="block">
              <span className="text-sm text-muted-foreground">Fee status</span>
              <select
                value={feeStatus}
                onChange={(e) => {
                  setFeeStatus(e.target.value);
                  if (e.target.value !== "paid") setFeePaidAt(null);
                }}
                className={inputCls}
              >
                <option value="pending">Not paid</option>
                <option value="pending_verification">Payment under verification</option>
                <option value="paid">Paid</option>
              </select>
            </label>
          </div>
          <Toggle label="Hide this student from the public tree" checked={hidden} onChange={setHidden} />
        </TabsContent>

        <TabsContent value="performance" className="pt-4">
          <PerformanceEditor value={performance} onChange={setPerformance} defaultStd={standard} defaultSchool={school} />
        </TabsContent>

        <TabsContent value="fees" className="pt-4">
          {base ? (
            <FeeRecords
              student={{ id: base.id, name: name.trim() || base.name, monthly_fee_amount: Number(fee) || 250 }}
              onProfileSynced={(status, paidAt) => {
                setFeeStatus(status);
                setFeePaidAt(paidAt);
              }}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
              Add the student first — then you can record their fee payments here.
            </p>
          )}
        </TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground">
        “Save profile” saves the Profile and Performance tabs. Fee records save as soon as you add, edit or delete them.
      </p>
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <button type="button" className={btnGhost} onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="button" className={btnPrimary} onClick={() => void save()} disabled={saving}>
          {saving ? "Saving…" : base ? "Save profile" : "Add to tree"}
        </button>
      </div>
    </div>
  );
}

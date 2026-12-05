import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  adminDeleteAdmission,
  adminUpdateAdmission,
  describeError,
  subscribeAdmissions,
  type Admission,
} from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";
import type { Student } from "@/lib/students";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StudentForm } from "./StudentForm";
import { Field, ImageField, btnDanger, btnGhost, btnPrimary, inputCls } from "./ui";

const STATUS: Record<string, { label: string; cls: string }> = {
  pending_verification: { label: "Awaiting check", cls: "bg-primary/20 text-primary" },
  verified: { label: "Payment verified", cls: "bg-success/20 text-success" },
  enrolled: { label: "On the tree", cls: "bg-success/20 text-success" },
  rejected: { label: "Rejected", cls: "bg-danger/20 text-danger" },
};

export function AdmissionsManager({ students, onCount }: { students: Student[] | null; onCount?: (n: number) => void }) {
  const [rows, setRows] = useState<Admission[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<Admission | null>(null);
  const [filter, setFilter] = useState<"new" | "all">("new");
  const [editing, setEditing] = useState<Admission | null>(null);
  const [search, setSearch] = useState("");

  useEffect(
    () =>
      subscribeAdmissions(
        (r) => {
          setRows(r);
          setError(null);
          onCount?.(r.filter((x) => x.status === "pending_verification" || x.status === "verified").length);
        },
        (e) => setError(describeError(e)),
      ),
    [onCount],
  );

  async function setStatus(a: Admission, status: string) {
    try {
      await adminUpdateAdmission(a.id, { status });
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  async function remove(a: Admission) {
    if (!window.confirm(`Delete the admission request for ${a.student_name}?`)) return;
    try {
      await adminDeleteAdmission(a.id);
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  if (error) return <p className="rounded-xl border border-danger/50 p-4 text-danger">{error}</p>;
  if (!rows || !students) return <p className="text-muted-foreground">Loading admissions…</p>;

  const q = search.trim().toLowerCase();
  const shown = rows
    .filter((r) => (filter === "all" ? true : r.status !== "enrolled" && r.status !== "rejected"))
    .filter(
      (r) =>
        !q ||
        [r.student_name, r.school_name, r.parent_mobile, r.transaction_id, r.standard].some((v) => v.toLowerCase().includes(q)),
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Requests sent from the “New Joining” form. Check the payment, then add the child to the tree with the photo and details they sent.
        </p>
        <div className="flex gap-2">
          <button type="button" className={filter === "new" ? btnPrimary : btnGhost} onClick={() => setFilter("new")}>To do</button>
          <button type="button" className={filter === "all" ? btnPrimary : btnGhost} onClick={() => setFilter("all")}>All ({rows.length})</button>
        </div>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, school, phone or transaction…"
        className={inputCls}
        aria-label="Search joining requests"
      />

      {shown.length === 0 && <p className="glass-card p-6 text-center text-muted-foreground">Nothing to show here yet.</p>}

      <ul className="space-y-3">
        {shown.map((a) => {
          const st = STATUS[a.status] ?? { label: a.status, cls: "bg-muted" };
          return (
            <li key={a.id} className="glass-card p-3 sm:p-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-primary bg-black/30">
                  {a.student_photo_url ? (
                    <img src={mediaUrl(a.student_photo_url)} alt="" className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">no photo</div>
                  )}
                </div>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-semibold">
                    {a.student_name} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] uppercase ${st.cls}`}>{st.label}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {a.standard} · {a.school_name}
                  </p>
                  <p className="text-sm">
                    📞 <a className="text-primary underline" href={`tel:${a.parent_mobile}`}>{a.parent_mobile}</a>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ₹{a.advance_amount} paid {a.payment_date} {a.payment_time}
                    {a.transaction_id && ` · Txn ${a.transaction_id}`}
                    {a.created_ms > 0 && ` · received ${new Date(a.created_ms).toLocaleString()}`}
                  </p>
                  {a.payment_screenshot_url && (
                    <a href={a.payment_screenshot_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-2 text-xs text-primary underline">
                      <img src={mediaUrl(a.payment_screenshot_url)} alt="" className="h-10 w-10 rounded-md border border-border object-cover" />
                      View payment screenshot
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} onClick={() => setEditing(a)}>
                    Edit details
                  </button>
                  {a.status !== "enrolled" && (
                    <button type="button" className={btnPrimary} onClick={() => setAdding(a)}>
                      Add to tree
                    </button>
                  )}
                  {a.status === "pending_verification" && (
                    <button type="button" className={btnGhost} onClick={() => void setStatus(a, "verified")}>Mark verified</button>
                  )}
                  {a.status !== "rejected" && a.status !== "enrolled" && (
                    <button type="button" className={btnGhost} onClick={() => void setStatus(a, "rejected")}>Reject</button>
                  )}
                  <button type="button" className={btnDanger} onClick={() => void remove(a)}>Delete</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-gold-glow">Edit {editing?.student_name}'s request</DialogTitle>
            <DialogDescription>
              Correct the details or change the photo. If the child is already on the tree, edit the student profile there too.
            </DialogDescription>
          </DialogHeader>
          {editing && <EditAdmissionForm key={editing.id} admission={editing} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={adding !== null} onOpenChange={(o) => !o && setAdding(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-gold-glow">Add {adding?.student_name} to the tree</DialogTitle>
            <DialogDescription>
              Details and photo come from the New Joining form. Fix anything you like, or replace the photo, then confirm.
            </DialogDescription>
          </DialogHeader>
          {adding && (
            <StudentForm
              key={adding.id}
              student={null}
              existing={students}
              admissionId={adding.id}
              prefill={{
                name: adding.student_name,
                standard: adding.standard,
                school_name: adding.school_name,
                photo_url: adding.student_photo_url,
              }}
              onCancel={() => setAdding(null)}
              onDone={async (studentId) => {
                try {
                  await adminUpdateAdmission(adding.id, { status: "enrolled", student_id: studentId });
                } catch (e) {
                  toast.error(describeError(e));
                }
                setAdding(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EditAdmissionForm({ admission, onClose }: { admission: Admission; onClose: () => void }) {
  const [f, setF] = useState({
    student_name: admission.student_name,
    standard: admission.standard,
    school_name: admission.school_name,
    parent_mobile: admission.parent_mobile,
    transaction_id: admission.transaction_id,
    advance_amount: String(admission.advance_amount),
    payment_date: admission.payment_date,
    payment_time: admission.payment_time,
    status: admission.status,
  });
  const [photo, setPhoto] = useState(admission.student_photo_url ?? "");
  const [paymentScreenshot, setPaymentScreenshot] = useState(admission.payment_screenshot_url ?? "");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function save() {
    if (f.student_name.trim().length < 2) return toast.error("Please enter the student's name.");
    if (!/^[+\d\s-]{7,20}$/.test(f.parent_mobile.trim())) return toast.error("That mobile number doesn't look right.");
    const amount = Number(f.advance_amount);
    if (!Number.isFinite(amount) || amount < 0) return toast.error("Advance amount must be a number.");
    setBusy(true);
    try {
      await adminUpdateAdmission(admission.id, {
        student_name: f.student_name.trim(),
        standard: f.standard,
        school_name: f.school_name.trim(),
        parent_mobile: f.parent_mobile.trim(),
        transaction_id: f.transaction_id.trim(),
        advance_amount: amount,
        payment_date: f.payment_date,
        payment_time: f.payment_time,
        status: f.status,
        student_photo_url: photo.trim() || null,
        payment_screenshot_url: paymentScreenshot.trim() || null,
      });
      toast.success("Request updated");
      onClose();
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <ImageField label="Student photo" value={photo} onChange={setPhoto} folder="students" round maxDim={900} hint="Used as the profile photo when you add the child to the tree." />
      <ImageField
        label="Payment screenshot"
        value={paymentScreenshot}
        onChange={setPaymentScreenshot}
        folder="admissions"
        maxDim={1600}
        hint="Replace or remove the screenshot submitted with this New Joining request."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Student name" value={f.student_name} onChange={(v) => set("student_name", v)} />
        <label className="block">
          <span className="text-sm text-muted-foreground">Standard</span>
          <select value={f.standard} onChange={(e) => set("standard", e.target.value)} className={inputCls}>
            {["1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard"].map((s) => (
              <option key={s}>{s}</option>
            ))}
            {f.standard && !/^[1-5](st|nd|rd|th) Standard$/.test(f.standard) && <option>{f.standard}</option>}
          </select>
        </label>
        <Field label="School name" value={f.school_name} onChange={(v) => set("school_name", v)} />
        <Field label="Parent mobile" type="tel" value={f.parent_mobile} onChange={(v) => set("parent_mobile", v)} />
        <Field label="Advance paid (₹)" type="number" value={f.advance_amount} onChange={(v) => set("advance_amount", v)} />
        <Field label="Transaction ID" value={f.transaction_id} onChange={(v) => set("transaction_id", v)} />
        <Field label="Payment date" type="date" value={f.payment_date} onChange={(v) => set("payment_date", v)} />
        <Field label="Payment time" type="time" value={f.payment_time} onChange={(v) => set("payment_time", v)} />
        <label className="block">
          <span className="text-sm text-muted-foreground">Status</span>
          <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
            {Object.entries(STATUS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className={btnPrimary} onClick={() => void save()} disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

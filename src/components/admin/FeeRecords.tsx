import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  adminAddPayment,
  adminDeletePayment,
  adminSaveStudent,
  adminVerifyPayment,
  adminUpdatePayment,
  describeError,
  subscribePayments,
  type Payment,
  type PaymentFields,
} from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";
import { Field, Toggle, btnDanger, btnGhost, btnPrimary, inputCls } from "./ui";

const METHODS: Record<string, string> = { upi_app: "UPI", cash: "Cash", bank: "Bank transfer", other: "Other" };
const monthLabel = (m: string) => {
  if (!/^\d{4}-\d{2}$/.test(m)) return "";
  return new Date(`${m}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" });
};

const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);

const blank = (amount: number): PaymentFields => ({
  amount,
  month: today().slice(0, 7),
  payment_date: today(),
  payment_time: nowTime(),
  method: "cash",
  transaction_id: "",
  note: "",
  status: "completed",
});

/** Fee history for one student: add, edit and delete records, and keep the profile's fee status in step. */
export function FeeRecords({
  student,
  onProfileSynced,
}: {
  student: { id: string; name: string; monthly_fee_amount: number };
  /** Called after this panel changed the profile's fee status, so an open profile form does not overwrite it. */
  onProfileSynced: (status: string, paidAt: string | null) => void;
}) {
  const [rows, setRows] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Payment | "new" | null>(null);

  useEffect(
    () =>
      subscribePayments(
        student.id,
        (r) => {
          setRows(r);
          setError(null);
        },
        (e) => setError(describeError(e)),
      ),
    [student.id],
  );

  async function setProfileStatus(status: "paid" | "pending") {
    const paidAt = status === "paid" ? new Date().toISOString() : null;
    try {
      await adminSaveStudent(student.id, { monthly_fee_status: status, fee_paid_at: paidAt });
      onProfileSynced(status, paidAt);
      toast.success(status === "paid" ? "Marked as paid" : "Marked as not paid");
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  async function remove(p: Payment) {
    if (!window.confirm(`Delete the ₹${p.amount} record from ${p.payment_date}?`)) return;
    try {
      await adminDeletePayment(p.id);
      toast.success("Record deleted");
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  async function verify(p: Payment) {
    const reference = p.transaction_id ? ` (reference ${p.transaction_id})` : "";
    if (
      !window.confirm(
        `Confirm that the ₹${p.amount} payment${reference} has been received?`,
      )
    ) {
      return;
    }
    const verifiedAt = new Date().toISOString();
    try {
      await adminVerifyPayment(student.id, p.id, verifiedAt);
      onProfileSynced("paid", verifiedAt);
      toast.success("Payment verified — profile marked as paid");
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  if (error) return <p className="rounded-xl border border-danger/50 p-3 text-sm text-danger">{error}</p>;

  const total = (rows ?? []).filter((r) => r.status === "completed").reduce((a, r) => a + r.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {rows ? `${rows.length} record${rows.length === 1 ? "" : "s"} · ₹${total} received` : "Loading…"}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => void setProfileStatus("paid")}>
            Mark this month paid
          </button>
          <button type="button" className={btnGhost} onClick={() => void setProfileStatus("pending")}>
            Mark not paid
          </button>
          <button type="button" className={btnPrimary} onClick={() => setEditing("new")} disabled={editing !== null}>
            + Add record
          </button>
        </div>
      </div>

      {editing && (
        <RecordForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? blank(student.monthly_fee_amount) : editing}
          isNew={editing === "new"}
          onCancel={() => setEditing(null)}
          onSave={async (fields, markProfilePaid) => {
            try {
              if (editing === "new") {
                await adminAddPayment(student, fields);
              } else {
                await adminUpdatePayment(editing.id, fields);
              }
              if (markProfilePaid) {
                const paidAt = new Date(`${fields.payment_date}T${fields.payment_time || "00:00"}`).toISOString();
                await adminSaveStudent(student.id, { monthly_fee_status: "paid", fee_paid_at: paidAt });
                onProfileSynced("paid", paidAt);
              }
              toast.success(editing === "new" ? "Record added" : "Record updated");
              setEditing(null);
            } catch (e) {
              toast.error(describeError(e));
            }
          }}
        />
      )}

      {rows && rows.length === 0 && !editing && (
        <p className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          No fee records yet. Payments made through the website appear here automatically; add cash or bank payments with “Add record”.
        </p>
      )}

      <ul className="space-y-2">
        {(rows ?? []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border p-3">
            <div className="min-w-0 flex-1 basis-44">
              <p className="font-semibold">
                ₹{p.amount}
                {monthLabel(p.month) && <span className="ml-2 text-sm font-normal text-muted-foreground">for {monthLabel(p.month)}</span>}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] uppercase ${
                    p.status === "completed" ? "bg-success/20 text-success" : "bg-primary/20 text-primary"
                  }`}
                >
                  {p.status === "completed" ? "received" : "pending"}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                {p.payment_date} {p.payment_time} · {METHODS[p.method] ?? p.method}
                {p.transaction_id && ` · Txn ${p.transaction_id}`}
              </p>
              {p.note && <p className="text-xs italic">{p.note}</p>}
              {p.screenshot_url && (
                <a href={mediaUrl(p.screenshot_url)} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
                  View screenshot
                </a>
              )}
            </div>
            <div className="flex gap-2">
              {p.status === "pending" && (
                <button type="button" className={btnPrimary} onClick={() => void verify(p)}>
                  Verify &amp; mark paid
                </button>
              )}
              <button type="button" className={btnGhost} onClick={() => setEditing(p)} disabled={editing !== null}>
                Edit
              </button>
              <button type="button" className={btnDanger} onClick={() => void remove(p)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RecordForm({
  initial,
  isNew,
  onSave,
  onCancel,
}: {
  initial: PaymentFields;
  isNew: boolean;
  onSave: (fields: PaymentFields, markProfilePaid: boolean) => Promise<void>;
  onCancel: () => void;
}) {
  const [f, setF] = useState<PaymentFields>({
    amount: initial.amount,
    month: initial.month,
    payment_date: initial.payment_date,
    payment_time: initial.payment_time,
    method: initial.method,
    transaction_id: initial.transaction_id,
    note: initial.note,
    status: initial.status,
  });
  const [markPaid, setMarkPaid] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof PaymentFields>(k: K, v: PaymentFields[K]) => setF((x) => ({ ...x, [k]: v }));

  async function submit() {
    if (!Number.isFinite(f.amount) || f.amount <= 0) return toast.error("Enter the amount received.");
    if (!f.payment_date) return toast.error("Pick the payment date.");
    setBusy(true);
    try {
      await onSave(f, markPaid && f.status === "completed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-primary/40 bg-primary/5 p-3 sm:p-4">
      <p className="font-semibold">{isNew ? "New fee record" : "Edit fee record"}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Amount (₹)" type="number" value={Number.isFinite(f.amount) ? f.amount : ""} onChange={(v) => set("amount", v === "" ? NaN : Number(v))} />
        <Field label="Fee for month" type="month" value={f.month} onChange={(v) => set("month", v)} />
        <Field label="Date paid" type="date" value={f.payment_date} onChange={(v) => set("payment_date", v)} />
        <Field label="Time" type="time" value={f.payment_time} onChange={(v) => set("payment_time", v)} />
        <label className="block">
          <span className="text-sm text-muted-foreground">Method</span>
          <select value={f.method} onChange={(e) => set("method", e.target.value)} className={inputCls}>
            {Object.entries(METHODS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm text-muted-foreground">Status</span>
          <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
            <option value="completed">Received</option>
            <option value="pending">Pending</option>
          </select>
        </label>
        <div className="col-span-2">
          <Field label="Transaction ID (optional)" value={f.transaction_id} onChange={(v) => set("transaction_id", v)} />
        </div>
      </div>
      <Field label="Note (optional)" value={f.note} onChange={(v) => set("note", v)} placeholder="e.g. paid in cash to teacher" />
      {f.status === "completed" && (
        <Toggle label="Also mark the profile's fee status as Paid" checked={markPaid} onChange={setMarkPaid} />
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className={btnGhost} onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className={btnPrimary} onClick={() => void submit()} disabled={busy}>
          {busy ? "Saving…" : "Save record"}
        </button>
      </div>
    </div>
  );
}

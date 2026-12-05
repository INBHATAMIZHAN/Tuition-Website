import { useState } from "react";
import { submitPayment } from "@/lib/academy";
import { toast } from "sonner";
import { UpiPayPanel } from "@/components/UpiPayPanel";

/** Monthly fee: opens straight to the fixed amount + UPI pay. No screenshot needed. */
export function PaymentDialog({
  open,
  onClose,
  studentId,
  amount,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  studentId: string;
  amount: number;
  onSubmitted: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [transactionId, setTransactionId] = useState("");

  if (!open) return null;

  async function confirmPaid() {
    setSaving(true);
    try {
      const now = new Date();
      await submitPayment({
        studentId,
        paymentDate: now.toISOString().slice(0, 10),
        paymentTime: now.toTimeString().slice(0, 5),
        transactionId: transactionId.trim() || undefined,
      });
      setSubmitted(true);
      await Promise.resolve(onSubmitted());
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  function close() {
    setSubmitted(false);
    setTransactionId("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-background/80 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto overscroll-contain glass-gold !bg-background/95 !rounded-b-none sm:!rounded-b-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8 animate-quote-in"
        role="dialog"
        aria-modal="true"
        aria-label="Monthly fee payment">
        <button
          onClick={close}
          aria-label="Close"
          className="absolute top-2 right-2 flex h-11 w-11 items-center justify-center text-2xl opacity-70 hover:opacity-100"
        >
          ✕
        </button>
        {submitted ? (
          <div className="text-center animate-zoom-in-fade">
            <div className="text-6xl" aria-hidden>
              ⏳
            </div>
            <h3 className="mt-3 font-display text-2xl text-gold-glow">Payment submitted</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              ₹{amount} is awaiting admin verification. Your profile will show Paid Successfully
              after the payment is confirmed.
            </p>
            <button type="button" className="btn-knowledge mt-6" onClick={close}>
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="font-display text-2xl text-gold-glow text-center mb-4">Monthly Fee</h3>
            <UpiPayPanel
              amount={amount}
              note="Inba Academy monthly fee"
              busy={saving}
              onConfirmPaid={confirmPaid}
              transactionId={transactionId}
              onTransactionIdChange={setTransactionId}
              confirmLabel="Submit for verification"
              verificationNote="The fee stays pending until an administrator confirms the UPI payment."
            />
          </>
        )}
      </div>
    </div>
  );
}

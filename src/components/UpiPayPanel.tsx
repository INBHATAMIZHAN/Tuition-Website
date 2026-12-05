import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { buildUpiLink, isMobileDevice, UPI_ID } from "@/lib/upi";

/**
 * Shared UPI payment block used by Monthly Fee and New Joining.
 * - Fixed amount and UPI ID (never typed by the user).
 * - "Pay with UPI" opens the UPI app; QR code is shown for desktop users.
 * - When the user returns from the UPI app, they confirm the result.
 *   (A website cannot read the result from a UPI app, so the user confirms.)
 */
export function UpiPayPanel({
  amount,
  note,
  busy = false,
  onConfirmPaid,
  transactionId,
  onTransactionIdChange,
  confirmLabel = "✅ Yes, I've paid",
  verificationNote,
}: {
  amount: number;
  note: string;
  busy?: boolean;
  onConfirmPaid: () => void | Promise<void>;
  transactionId?: string;
  onTransactionIdChange?: (value: string) => void;
  confirmLabel?: string;
  verificationNote?: string;
}) {
  const [launched, setLaunched] = useState(false);
  const [returned, setReturned] = useState(false);
  const launchedRef = useRef(false);
  const link = buildUpiLink({ amount, note });
  const mobile = isMobileDevice();

  // Detect the user coming back from the UPI app.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && launchedRef.current) setReturned(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  function launch() {
    launchedRef.current = true;
    setLaunched(true);
    setReturned(false);
    window.location.href = link;
  }

  return (
    <div className="text-center">
      <p className="text-sm text-muted-foreground">Amount to pay</p>
      <p className="font-display text-4xl font-bold text-primary">₹{amount}</p>
      <p className="mt-1 text-xs text-muted-foreground break-all">Paying to {UPI_ID}</p>

      {mobile ? (
        <button type="button" className="btn-knowledge mt-5 w-full" onClick={launch}>
          📲 Pay ₹{amount} with UPI
        </button>
      ) : (
        <>
          <div className="mt-5 mx-auto w-fit rounded-2xl bg-white p-3">
            <QRCodeSVG value={link} size={200} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Scan with any UPI app — amount is pre-filled.
          </p>
          <button
            type="button"
            className="mt-3 text-sm text-primary underline"
            onClick={() => {
              launchedRef.current = true;
              setLaunched(true);
            }}
          >
            I've scanned and paid
          </button>
        </>
      )}

      {launched && (
        <div
          className={`mt-5 rounded-2xl border p-4 ${returned ? "border-primary/60 bg-primary/10" : "border-border"}`}
        >
          <p className="text-sm font-semibold">Did your payment go through?</p>
          {verificationNote && (
            <p className="mt-1 text-xs text-muted-foreground">{verificationNote}</p>
          )}
          {onTransactionIdChange && (
            <label className="mt-3 block text-left">
              <span className="text-xs text-muted-foreground">
                UPI transaction ID / reference (optional)
              </span>
              <input
                type="text"
                value={transactionId ?? ""}
                onChange={(e) => onTransactionIdChange(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="mt-1 w-full rounded-xl border border-border bg-input/60 px-3 py-2 text-sm"
              />
            </label>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy}
              className="btn-knowledge flex-1 disabled:opacity-60"
              onClick={onConfirmPaid}
            >
              {busy ? "Saving…" : confirmLabel}
            </button>
            {mobile && (
              <button
                type="button"
                disabled={busy}
                className="flex-1 rounded-full glass-card px-4 py-2 text-sm font-semibold"
                onClick={launch}
              >
                Try again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

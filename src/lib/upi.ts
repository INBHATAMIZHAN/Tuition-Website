/** Fixed receiver details for all Inba Academy UPI payments. */
export const UPI_ID = "alagiyathamizhmagancse07@oksbi";
export const UPI_PAYEE_NAME = "Inba Academy";

/**
 * Builds a UPI deep link. On a phone this opens the user's UPI app
 * (GPay, PhonePe, Paytm, BHIM...) with the payee and amount pre-filled,
 * so the user never types the UPI ID or the amount.
 */
export function buildUpiLink(opts: { amount: number; note: string }) {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_PAYEE_NAME,
    am: opts.amount.toFixed(2),
    cu: "INR",
    tn: opts.note,
  });
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}

export function isMobileDevice() {
  return typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

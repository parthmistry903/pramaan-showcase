// Indian number formats: ₹1,19,51,000, "₹1.2 crore", "₹4.36 lakh", and record dates as "11 Dec 1988".
// Formatters are built once (Intl objects are slow to create). Money stays a plain number of rupees here.

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const grouped = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** ₹1,19,51,000 (whole rupees, Indian grouping) */
export const inr = (n: number): string => rupees.format(Math.round(n));

/** 1,19,51,000 (no symbol) */
export const int = (n: number): string => grouped.format(Math.round(n));

/** ₹1.2 crore, ₹4.36 lakh, ₹21,959: short form for prose */
export function inrShort(n: number, digits = 2): string {
  const trim = (x: number) => String(Number(x.toFixed(digits)));
  if (n >= 1e7) return `₹${trim(n / 1e7)} crore`;
  if (n >= 1e5) return `₹${trim(n / 1e5)} lakh`;
  return inr(n);
}

/** 0.2943 -> "29%"; pct(0.2943, 1) -> "29.4%" */
export const pct = (p: number, digits = 0): string => `${(Math.round(p * 100 * 10 ** digits) / 10 ** digits).toFixed(digits)}%`;

/** "1988-12-11" -> "11 Dec 1988" */
export const date = (iso: string): string => day.format(new Date(`${iso}T00:00:00Z`));

/** "1eeaa7ce83ce1158…" */
export const hash = (h: string, keep = 16): string => `${h.slice(0, keep)}…`;

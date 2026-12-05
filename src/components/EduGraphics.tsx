import type { ReactElement, SVGProps } from "react";

/** Simple stroke icon set for educational topics (24×24 grid). */
export type EduIconName =
  | "book"
  | "calc"
  | "language"
  | "chart"
  | "cap"
  | "bulb"
  | "atom"
  | "pencil"
  | "globe"
  | "award"
  | "users"
  | "clock";

const PATHS: Record<EduIconName, ReactElement> = {
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
      <path d="M9 8h7M9 12h5" />
    </>
  ),
  calc: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8.5 7h7" />
      <path d="M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" strokeWidth={2.4} />
    </>
  ),
  language: (
    <>
      <path d="M3 5h10M8 3v2M5 9c1.2 3 3.4 5.2 6 6M11 9c-1 3-3.4 5.6-7 7" />
      <path d="m13 21 4.5-10L22 21M14.8 17h5.4" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
      <path d="M16 8h3v3" />
    </>
  ),
  cap: (
    <>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11.5V16c0 1.3 2.7 3 6 3s6-1.7 6-3v-4.5" />
      <path d="M22 9v6" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
    </>
  ),
  atom: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="9.5" ry="4" />
      <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  pencil: (
    <>
      <path d="m4 20 1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" />
      <path d="m14.5 6.5 3 3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5c2.8 2.7 4 5.9 4 9.5s-1.2 6.8-4 9.5c-2.8-2.7-4-5.9-4-9.5s1.2-6.8 4-9.5Z" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.5 14 -1.5 8 5-3 5 3-1.5-8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" />
      <path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.3 3.5 5.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 6.5V12l3.5 2" />
    </>
  ),
};

export function EduIcon({
  name,
  size = 24,
  ...rest
}: { name: EduIconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Large decorative open-book illustration (used beside the quote). */
export function OpenBookIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden>
      <defs>
        <linearGradient id="pgL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff8e1" />
          <stop offset="1" stopColor="#f4dfa6" />
        </linearGradient>
        <linearGradient id="pgR" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf3" />
          <stop offset="1" stopColor="#f1d78f" />
        </linearGradient>
        <linearGradient id="cover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f3a8a" />
          <stop offset="1" stopColor="#10204f" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#ffd34d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd34d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="110" rx="170" ry="105" fill="url(#glow)" />
      {/* rays of light */}
      <g stroke="#ffd34d" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round">
        <path d="M180 120V40" />
        <path d="M150 125 112 55" />
        <path d="M210 125 248 55" />
        <path d="M125 135 62 90" />
        <path d="M235 135 298 90" />
      </g>
      {/* cover */}
      <path d="M22 168c40-16 104-12 158 18 54-30 118-34 158-18v50c-40-16-104-12-158 18-54-30-118-34-158-18v-50Z" fill="url(#cover)" />
      {/* pages */}
      <path d="M32 148c40-14 100-10 148 16v56c-48-26-108-30-148-16v-56Z" fill="url(#pgL)" stroke="#d9b45a" strokeWidth="2" />
      <path d="M328 148c-40-14-100-10-148 16v56c48-26 108-30 148-16v-56Z" fill="url(#pgR)" stroke="#d9b45a" strokeWidth="2" />
      {/* text lines */}
      <g stroke="#b88a2b" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round">
        <path d="M56 168c26-6 60-3 100 14" />
        <path d="M56 184c26-6 60-3 100 14" />
        <path d="M56 200c26-6 60-3 100 14" />
        <path d="M304 168c-26-6-60-3-100 14" />
        <path d="M304 184c-26-6-60-3-100 14" />
        <path d="M304 200c-26-6-60-3-100 14" />
      </g>
      {/* graduation cap floating above */}
      <g transform="translate(138 18)">
        <path d="m0 26 42-20 42 20-42 20L0 26Z" fill="#14203f" stroke="#ffd34d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 38v16c0 5 10 10 24 10s24-5 24-10V38l-24 11-24-11Z" fill="#1d2f63" stroke="#ffd34d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M84 26v26" stroke="#ffd34d" strokeWidth="3" strokeLinecap="round" />
        <circle cx="84" cy="56" r="4.5" fill="#ffd34d" />
      </g>
    </svg>
  );
}

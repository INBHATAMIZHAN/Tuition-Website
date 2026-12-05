import { Link } from "@tanstack/react-router";
import type { CSSProperties, HTMLAttributes } from "react";
import type { Student } from "@/lib/students";
import { mediaUrl } from "@/lib/media";
import { ART_H, ART_W, type Slot } from "@/lib/tree-layout";
import boy from "@/assets/student-boy.png";
import girl from "@/assets/student-girl.png";

const FALLBACKS = [boy, girl];
export const avatarFor = (s: Student, i: number) =>
  mediaUrl(s.photo_url) ?? FALLBACKS[i % FALLBACKS.length];

const ROBOTO = 'Roboto, "Helvetica Neue", Arial, sans-serif';
export const cq = (n: number) => `${(n / ART_W) * 100}cqw`;

/** Desktop ornament: chain, clasp, golden portrait ring and name plate. */
export function DesktopOrnamentBody({
  student,
  index,
  size = "md",
}: {
  student: Student;
  index: number;
  size?: "sm" | "md";
}) {
  return (
    <>
      <span aria-hidden className="chain-link h-6 sm:h-12 w-[3px] rounded-full" />
      <span
        aria-hidden
        className="w-3 h-3 rounded-full -mt-[3px] shadow-[0_0_12px_oklch(0.82_0.17_85/0.9)]"
        style={{ background: "var(--gradient-gold)" }}
      />
      <div
        className={`relative -mt-[2px] rounded-full p-[3px] animate-glow-pulse transition-transform duration-500 group-hover:scale-110 ${
          size === "sm" ? "w-20 h-20" : "w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28"
        }`}
        style={{
          background: "var(--gradient-gold)",
          boxShadow: "0 10px 30px oklch(0 0 0 / 0.55), inset 0 2px 6px oklch(1 0 0 / 0.5)",
        }}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-card border-2 border-background">
          <img
            src={avatarFor(student, index)}
            alt={`${student.name} portrait`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={(e) => {
              const el = e.currentTarget;
              const fallback = index % 2 === 0 ? boy : girl;
              if (el.src !== fallback) el.src = fallback;
            }}
            className="w-full h-full object-cover object-top scale-125 group-hover:scale-150 transition-transform duration-500"
          />
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-full"
          style={{ background: "linear-gradient(145deg, oklch(1 0 0 / 0.38) 0%, transparent 45%)" }}
        />
        <span className="absolute -top-2 -right-2 text-lg sm:text-2xl animate-float">🦋</span>
      </div>
      <div className="mt-2 px-2 py-0.5 rounded-full glass-gold text-center">
        <p className="font-semibold text-[10px] sm:text-xs whitespace-nowrap">{student.name}</p>
        <p className="text-[9px] sm:text-[10px] text-primary/90">{student.standard}</p>
      </div>
    </>
  );
}

/**
 * Mobile ornament for the 941 × 1672 artwork. With `asLink` it opens the profile;
 * otherwise it is a plain box the admin editor can drag around.
 */
export function MobileOrnament({
  student,
  index,
  slot,
  asLink = true,
  boxProps,
  sway = true,
}: {
  student: Student;
  index: number;
  slot: Slot;
  asLink?: boolean;
  boxProps?: HTMLAttributes<HTMLDivElement>;
  sway?: boolean;
}) {
  const { cx, cy, r, lx1, lx2, ly1, ly2 } = slot;
  const ring = r + 4;
  const bx1 = Math.min(cx - ring, lx1);
  const bx2 = Math.max(cx + ring, lx2);
  const by1 = cy - ring - 10;
  const by2 = Math.max(cy + ring, ly2);
  const fallback = index % 2 === 0 ? boy : girl;

  const boxStyle: CSSProperties = {
    left: cq(bx1),
    top: cq(by1),
    width: cq(bx2 - bx1),
    height: cq(by2 - by1),
  };

  const inner = (
    <div
      className={`absolute inset-0 ${sway ? "tree-sway" : ""}`}
      style={{ transformOrigin: `${((cx - bx1) / (bx2 - bx1)) * 100}% 0%`, animationDelay: `${index * 0.4}s` }}
    >
      <span
        aria-hidden
        className="absolute rounded-full"
        style={{
          left: cq(cx - bx1 - 9),
          top: cq(0),
          width: cq(18),
          height: cq(18),
          background: "var(--gradient-gold)",
          boxShadow: "0 0 10px oklch(0.82 0.17 85 / 0.9), inset 0 1px 2px oklch(1 0 0 / 0.6)",
          zIndex: 2,
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          left: cq(cx - ring - bx1),
          top: cq(cy - ring - by1),
          width: cq(ring * 2),
          height: cq(ring * 2),
          padding: cq(7),
          background: "linear-gradient(145deg, #ffe58a 0%, #e8a91c 38%, #fff0a8 55%, #c98410 100%)",
          boxShadow:
            "0 6px 18px rgba(40,20,0,0.55), 0 0 22px rgba(255,200,60,0.55), inset 0 2px 4px rgba(255,255,255,0.7)",
        }}
      >
        <div
          className="w-full h-full rounded-full overflow-hidden"
          style={{ background: "#fff", boxShadow: "inset 0 0 0 2px rgba(120,70,0,0.55)" }}
        >
          <img
            src={mediaUrl(student.photo_url) ?? fallback}
            alt={`${student.name} portrait`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={(e) => {
              const el = e.currentTarget;
              if (el.src !== fallback) el.src = fallback;
            }}
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>
      <div
        className="absolute flex flex-col items-center justify-center text-center"
        style={{
          left: cq((lx1 + lx2) / 2 - bx1),
          top: cq(ly1 - by1),
          transform: "translateX(-50%)",
          width: "max-content",
          minWidth: cq(lx2 - lx1),
          height: cq(ly2 - ly1),
          padding: `0 ${cq(14)}`,
          borderRadius: cq(26),
          background: "linear-gradient(180deg, #7a4a14 0%, #4b2a0a 55%, #3a1f06 100%)",
          border: `${cq(3)} solid #e6a823`,
          boxShadow:
            "0 6px 14px rgba(30,15,0,0.55), inset 0 1px 0 rgba(255,225,140,0.55), inset 0 -2px 4px rgba(0,0,0,0.35)",
          lineHeight: 1.15,
        }}
      >
        <span
          className="font-bold text-white whitespace-nowrap"
          style={{ fontSize: cq(22), fontFamily: ROBOTO, textShadow: "0 1px 2px rgba(0,0,0,0.7)" }}
        >
          {student.name}
        </span>
        <span className="font-semibold whitespace-nowrap" style={{ fontSize: cq(17.5), color: "#ffd86b", fontFamily: ROBOTO }}>
          {student.standard}
        </span>
      </div>
    </div>
  );

  if (!asLink) {
    const { style, className, ...rest } = boxProps ?? {};
    return (
      <div {...rest} className={`absolute block ${className ?? ""}`} style={{ ...boxStyle, ...style }}>
        {inner}
      </div>
    );
  }

  return (
    <Link
      to="/student/$id"
      params={{ id: student.id }}
      aria-label={`Open ${student.name}'s profile`}
      className="absolute block active:scale-[0.97] transition-transform"
      style={boxStyle}
    >
      {inner}
    </Link>
  );
}

export { ART_H, ART_W };

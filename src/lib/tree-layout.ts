import type { Student } from "@/lib/students";

/* Shared geometry for the Tree of Knowledge (public page + admin editor). */

export const ART_W = 941;
export const ART_H = 1672;

export type Pt = { x: number; y: number };
export type MPt = { cx: number; cy: number };
export type Slot = { cx: number; cy: number; r: number; lx1: number; lx2: number; ly1: number; ly2: number };

/** Desktop canopy "hooks" (percent of the picture). */
export const BRANCH_POSITIONS: Pt[] = [
  { x: 16, y: 24 }, { x: 38, y: 18 }, { x: 62, y: 18 }, { x: 84, y: 24 },
  { x: 27, y: 50 }, { x: 50, y: 44 }, { x: 73, y: 50 },
  { x: 38, y: 70 }, { x: 62, y: 70 }, { x: 12, y: 68 }, { x: 88, y: 68 }, { x: 50, y: 84 },
];

/** The eight hooks painted into the mobile artwork (matches the reference design). */
export const MOBILE_SLOTS: Record<string, Slot> = {
  "18f58110-e17d-4213-bc72-fef8daefcc41": { cx: 240, cy: 303, r: 75, lx1: 152, lx2: 325, ly1: 362, ly2: 420 },
  "445dd0b6-159f-4432-bec7-94d28d4dc0a3": { cx: 611, cy: 374, r: 71, lx1: 530, lx2: 692, ly1: 432, ly2: 490 },
  "a0df848e-6cc3-4ba0-9eae-92f09dcac704": { cx: 173, cy: 588, r: 73, lx1: 85, lx2: 260, ly1: 640, ly2: 698 },
  "703eff75-367b-476a-a4ce-4769ed946869": { cx: 496, cy: 660, r: 72, lx1: 415, lx2: 577, ly1: 718, ly2: 778 },
  "def9c7a7-d9a6-4fbe-a7d5-87c33bed2d89": { cx: 812, cy: 752, r: 72, lx1: 733, lx2: 888, ly1: 818, ly2: 878 },
  "8f528b5c-9798-4811-b769-f76d0ca7605c": { cx: 188, cy: 925, r: 75, lx1: 95, lx2: 270, ly1: 995, ly2: 1057 },
  "fa436aef-345b-452c-86e4-b34ea44a249a": { cx: 563, cy: 1070, r: 73, lx1: 478, lx2: 648, ly1: 1122, ly2: 1182 },
  "f4e857f3-286f-4d7f-95bd-54c6639ac9ac": { cx: 826, cy: 1160, r: 75, lx1: 738, lx2: 910, ly1: 1225, ly2: 1288 },
};

/** Ordered hook centres (the painted ones first, then open spots on the canopy). */
export const MOBILE_HOOKS: MPt[] = [
  ...Object.values(MOBILE_SLOTS).map((s) => ({ cx: s.cx, cy: s.cy })),
  { cx: 760, cy: 150 }, { cx: 130, cy: 140 }, { cx: 470, cy: 165 },
  { cx: 120, cy: 1270 }, { cx: 560, cy: 1290 }, { cx: 800, cy: 960 },
];
export const PAINTED_HOOKS = Object.keys(MOBILE_SLOTS).length;

export function slotAt(cx: number, cy: number): Slot {
  return { cx, cy, r: 73, lx1: cx - 86, lx2: cx + 86, ly1: cy + 59, ly2: cy + 117 };
}

export function desktopPos(s: Pick<Student, "tree">, index: number): Pt {
  return s.tree?.d ?? BRANCH_POSITIONS[index % BRANCH_POSITIONS.length];
}

export function mobileCentre(s: Pick<Student, "id" | "tree">, index: number): MPt {
  if (s.tree?.m) return s.tree.m;
  const base = MOBILE_SLOTS[s.id];
  if (base) return { cx: base.cx, cy: base.cy };
  const h = MOBILE_HOOKS[(PAINTED_HOOKS + index) % MOBILE_HOOKS.length];
  return h;
}

/** Full ornament geometry for a student (keeps the hand-tuned label boxes of the original eight). */
export function mobileSlot(s: Pick<Student, "id" | "tree">, index: number): Slot {
  const c = mobileCentre(s, index);
  const base = MOBILE_SLOTS[s.id];
  if (!base) return slotAt(c.cx, c.cy);
  const dx = c.cx - base.cx;
  const dy = c.cy - base.cy;
  return { ...base, cx: c.cx, cy: c.cy, lx1: base.lx1 + dx, lx2: base.lx2 + dx, ly1: base.ly1 + dy, ly2: base.ly2 + dy };
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** First open canopy hook for a newly added student (desktop). */
export function freeDesktopSpot(taken: Pt[]): Pt {
  for (const h of BRANCH_POSITIONS) if (taken.every((t) => dist(t, h) > 9)) return { ...h };
  const n = taken.length;
  return { x: 12 + ((n * 17) % 76), y: 20 + ((n * 23) % 62) };
}

/** First open canopy hook for a newly added student (mobile artwork). */
export function freeMobileSpot(taken: MPt[]): MPt {
  for (const h of MOBILE_HOOKS) {
    if (taken.every((t) => Math.hypot(t.cx - h.cx, t.cy - h.cy) > 150)) return { ...h };
  }
  const n = taken.length;
  return { cx: 120 + ((n * 211) % 700), cy: 200 + ((n * 317) % 1000) };
}

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { toast } from "sonner";
import { adminSaveLayout, describeError, type LayoutMap } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";
import { useSiteContent } from "@/lib/site";
import type { Student } from "@/lib/students";
import {
  ART_H,
  ART_W,
  BRANCH_POSITIONS,
  MOBILE_HOOKS,
  desktopPos,
  mobileCentre,
  mobileSlot,
} from "@/lib/tree-layout";
import { DesktopOrnamentBody, MobileOrnament, avatarFor } from "@/components/TreeOrnaments";
import treeImg from "@/assets/knowledge-tree.jpg";
import treeMobileImg from "@/assets/tree-of-knowledge-mobile.jpg";
import { Toggle, btnGhost, btnPrimary, inputCls } from "./ui";

type Mode = "desktop" | "mobile";
type Origin = { d: { x: number; y: number }; m: { cx: number; cy: number } };

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const resolve = (s: Student, i: number) => ({ d: { ...desktopPos(s, i) }, m: { ...mobileCentre(s, i) } });

// Hooks are compared in "screen-like" units so the snap distance feels the same in both directions.
const dDist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.69);
const mDist = (a: { cx: number; cy: number }, b: { cx: number; cy: number }) => Math.hypot(a.cx - b.cx, a.cy - b.cy);

/** Index of the hook a student currently sits on, or -1. */
function hookOf(l: LayoutMap, id: string, mode: Mode): number {
  const p = l[id];
  if (!p) return -1;
  return mode === "desktop"
    ? BRANCH_POSITIONS.findIndex((h) => dDist(h, p.d) < 1.5)
    : MOBILE_HOOKS.findIndex((h) => mDist(h, p.m) < 40);
}

/** Puts `id` on hook `hookIdx`; whoever was there takes the dragged profile's previous spot. */
function placeOnHook(l: LayoutMap, id: string, hookIdx: number, mode: Mode, origin: Origin): LayoutMap {
  const next: LayoutMap = { ...l };
  const occupant = Object.keys(l).find((other) => other !== id && hookOf(l, other, mode) === hookIdx);
  if (mode === "desktop") {
    next[id] = { ...l[id], d: { ...BRANCH_POSITIONS[hookIdx] } };
    if (occupant) next[occupant] = { ...l[occupant], d: { ...origin.d } };
  } else {
    next[id] = { ...l[id], m: { ...MOBILE_HOOKS[hookIdx] } };
    if (occupant) next[occupant] = { ...l[occupant], m: { ...origin.m } };
  }
  return next;
}

export function TreeEditor({ students }: { students: Student[] | null }) {
  const site = useSiteContent();
  const [mode, setMode] = useState<Mode>("desktop");
  const [layout, setLayout] = useState<LayoutMap>({});
  const [dirty, setDirty] = useState(false);
  const [snap, setSnap] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const canvas = useRef<HTMLDivElement>(null);
  const press = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const origin = useRef<Origin | null>(null);

  // Load positions from the database; never overwrite unsaved edits.
  useEffect(() => {
    if (!students) return;
    setLayout((prev) => {
      const next: LayoutMap = {};
      students.forEach((s, i) => {
        next[s.id] = dirty && prev[s.id] ? prev[s.id] : resolve(s, i);
      });
      return next;
    });
  }, [students, dirty]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!students) return <p className="text-muted-foreground">Loading students…</p>;
  if (students.length === 0) return <p className="glass-card p-6 text-center text-muted-foreground">Add a student first.</p>;

  const handlers = (id: string) => ({
    onPointerDown: (e: RPointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      press.current = { id, x: e.clientX, y: e.clientY, moved: false };
      origin.current = JSON.parse(JSON.stringify({ d: layout[id].d, m: layout[id].m })) as Origin;
      setDragId(id);
    },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      const p = press.current;
      const o = origin.current;
      const box = canvas.current?.getBoundingClientRect();
      if (!p || p.id !== id || !o || !box) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (Math.abs(dx) + Math.abs(dy) < 3 && !p.moved) return; // a tap, not a drag
      p.moved = true;
      setDirty(true);
      setLayout((l) =>
        mode === "desktop"
          ? {
              ...l,
              [id]: {
                ...l[id],
                d: {
                  x: clamp(o.d.x + (dx / box.width) * 100, 3, 97),
                  y: clamp(o.d.y + (dy / box.height) * 100, 2, 92),
                },
              },
            }
          : {
              ...l,
              [id]: {
                ...l[id],
                m: {
                  cx: clamp(o.m.cx + (dx / box.width) * ART_W, 80, ART_W - 80),
                  cy: clamp(o.m.cy + (dy / box.width) * ART_W, 90, ART_H - 140),
                },
              },
            },
      );
    },
    onPointerUp: () => finish(id),
    onPointerCancel: () => finish(id),
  });

  function finish(id: string) {
    const p = press.current;
    if (p?.id !== id) return;
    press.current = null;
    setDragId(null);
    const o = origin.current;
    if (!snap || !o || !p.moved) return;
    setLayout((l) => {
      const me = l[id];
      if (!me) return l;
      let best = -1;
      let bestD = Infinity;
      if (mode === "desktop") {
        BRANCH_POSITIONS.forEach((h, i) => {
          const d = dDist(h, me.d);
          if (d < bestD) [best, bestD] = [i, d];
        });
        if (bestD > 7) return l;
      } else {
        MOBILE_HOOKS.forEach((h, i) => {
          const d = mDist(h, me.m);
          if (d < bestD) [best, bestD] = [i, d];
        });
        if (bestD > 110) return l;
      }
      return placeOnHook(l, id, best, mode, o);
    });
  }

  function assign(id: string, hookIdx: number) {
    if (hookIdx < 0) return;
    setDirty(true);
    setLayout((l) => placeOnHook(l, id, hookIdx, mode, { d: l[id].d, m: l[id].m }));
  }

  function resetAll() {
    if (!window.confirm("Put every student back on the original arrangement? (Nothing is saved until you press Save.)")) return;
    const next: LayoutMap = {};
    students!.forEach((s, i) => {
      next[s.id] = {
        d: { ...desktopPos({ tree: undefined }, i) },
        m: { ...mobileCentre({ id: s.id, tree: undefined }, i) },
      };
    });
    setLayout(next);
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    try {
      await adminSaveLayout(layout);
      setDirty(false);
      toast.success("Tree layout saved — visitors see it now");
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setSaving(false);
    }
  }

  const hooks = mode === "desktop" ? BRANCH_POSITIONS.length : MOBILE_HOOKS.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Layout to edit">
          <button type="button" role="tab" aria-selected={mode === "desktop"} className={mode === "desktop" ? btnPrimary : btnGhost} onClick={() => setMode("desktop")}>
            🖥 Desktop &amp; tablet
          </button>
          <button type="button" role="tab" aria-selected={mode === "mobile"} className={mode === "mobile" ? btnPrimary : btnGhost} onClick={() => setMode("mobile")}>
            📱 Phone
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Toggle label="Snap to branch hooks" checked={snap} onChange={setSnap} />
          <button type="button" className={btnGhost} onClick={resetAll}>Reset</button>
          <button type="button" className={btnPrimary} disabled={!dirty || saving} onClick={() => void save()}>
            {saving ? "Saving…" : dirty ? "Save layout" : "Saved ✓"}
          </button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Drag a portrait to a new spot, or pick a branch from the list. Dropping on an occupied hook swaps the two students.
        {mode === "mobile" &&
          " The phone painting has 8 painted hooks — moving a portrait off them leaves the painted ring behind, so prefer swapping or the extra hooks 9–14."}
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {mode === "desktop" ? (
          <div
            ref={canvas}
            className="relative w-full select-none overflow-hidden rounded-3xl glass-card"
            style={{ aspectRatio: "1248 / 860" }}
          >
            <img
              src={mediaUrl(site.tree.desktopImage) ?? treeImg}
              alt="Tree of Knowledge"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {BRANCH_POSITIONS.map((h, i) => (
              <span
                key={i}
                aria-hidden
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/40 bg-black/20 px-2 text-[10px] font-bold text-white/80"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
              >
                {i + 1}
              </span>
            ))}
            {students.map((s, i) => {
              const p = layout[s.id];
              if (!p) return null;
              return (
                <div
                  key={s.id}
                  {...handlers(s.id)}
                  className={`group absolute flex -translate-x-1/2 cursor-grab flex-col items-center ${dragId === s.id ? "cursor-grabbing drop-shadow-2xl" : ""} ${s.hidden ? "opacity-40" : ""}`}
                  style={{ left: `${p.d.x}%`, top: `${p.d.y}%`, touchAction: "none", zIndex: dragId === s.id ? 30 : 10 }}
                >
                  <DesktopOrnamentBody student={s} index={i} />
                </div>
              );
            })}
          </div>
        ) : (
          <div
            ref={canvas}
            className="relative mx-auto w-full max-w-[430px] select-none overflow-hidden rounded-3xl"
            style={{ containerType: "inline-size", aspectRatio: `${ART_W} / ${ART_H}`, background: "#2c4a12" }}
          >
            <img
              src={mediaUrl(site.tree.mobileImage) ?? treeMobileImg}
              alt="Tree of Knowledge (phone)"
              width={ART_W}
              height={ART_H}
              draggable={false}
              className="absolute inset-0 h-full w-full"
            />
            {MOBILE_HOOKS.map((h, i) => (
              <span
                key={i}
                aria-hidden
                className="pointer-events-none absolute flex items-center justify-center rounded-full border-2 border-dashed border-white/60 bg-black/20 text-[10px] font-bold text-white"
                style={{
                  left: `${((h.cx - 22) / ART_W) * 100}cqw`,
                  top: `${((h.cy - 22) / ART_W) * 100}cqw`,
                  width: `${(44 / ART_W) * 100}cqw`,
                  height: `${(44 / ART_W) * 100}cqw`,
                }}
              >
                {i + 1}
              </span>
            ))}
            {students.map((s, i) => {
              const p = layout[s.id];
              if (!p) return null;
              return (
                <MobileOrnament
                  key={s.id}
                  student={s}
                  index={i}
                  slot={mobileSlot({ id: s.id, tree: { m: p.m } }, i)}
                  asLink={false}
                  sway={false}
                  boxProps={{
                    ...handlers(s.id),
                    className: `cursor-grab ${dragId === s.id ? "cursor-grabbing" : ""} ${s.hidden ? "opacity-40" : ""}`,
                    style: { touchAction: "none", zIndex: dragId === s.id ? 30 : 10 },
                  }}
                />
              );
            })}
          </div>
        )}

        <aside className="glass-card h-fit space-y-2 p-3">
          <h3 className="font-display text-lg text-gold-glow">Branches</h3>
          <ul className="space-y-2">
            {students.map((s, i) => {
              const h = hookOf(layout, s.id, mode);
              return (
                <li key={s.id} className="flex items-center gap-2">
                  <img src={avatarFor(s, i)} alt="" className="h-9 w-9 shrink-0 rounded-full border border-primary object-cover object-top" />
                  <span className="min-w-0 flex-1 truncate text-sm">{s.name}</span>
                  <select
                    aria-label={`Branch for ${s.name}`}
                    value={h}
                    onChange={(e) => assign(s.id, Number(e.target.value))}
                    className={`${inputCls} !mt-0 !w-28 !py-1.5 text-sm`}
                  >
                    {h < 0 && <option value={-1}>Custom</option>}
                    {Array.from({ length: hooks }, (_, n) => (
                      <option key={n} value={n}>Branch {n + 1}</option>
                    ))}
                  </select>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}

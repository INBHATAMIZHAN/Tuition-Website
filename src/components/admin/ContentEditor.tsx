import { ICON_CHOICES, FONT_CHOICES, type SiteContent, type SiteQuote, type SitePillar } from "@/lib/site";
import { EduIcon } from "@/components/EduGraphics";
import teacher from "@/assets/teacher-character.png";
import studentA from "@/assets/student-a.png";
import studentB from "@/assets/student-b.png";
import studentC from "@/assets/student-c.png";
import studentD from "@/assets/student-d.png";
import treeImg from "@/assets/knowledge-tree.jpg";
import treeMobileImg from "@/assets/tree-of-knowledge-mobile.jpg";
import gateImg from "@/assets/school-gate.jpg";
import teacherWelcomeAsset from "@/assets/teacher-inbhatamizhan.png.asset.json";
import { mediaUrl } from "@/lib/media";
import type { SiteJoining } from "@/lib/site";
import { Field, ImageField, Section, TextArea, btnDanger, btnGhost, inputCls } from "./ui";

type Props = { draft: SiteContent; setDraft: (fn: (d: SiteContent) => SiteContent) => void };

const uid = () => Math.random().toString(36).slice(2, 9);

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/* ------------------------------ Homepage ------------------------------ */
export function HomepageEditor({ draft, setDraft }: Props) {
  const h = draft.hero;
  const setHero = (patch: Partial<SiteContent["hero"]>) => setDraft((d) => ({ ...d, hero: { ...d.hero, ...patch } }));

  const updatePillar = (i: number, patch: Partial<SitePillar>) =>
    setDraft((d) => ({ ...d, pillars: d.pillars.map((p, n) => (n === i ? { ...p, ...patch } : p)) }));

  return (
    <div className="space-y-6">
      <Section title="Hero (top of the home page)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Small badge text" value={h.badge} onChange={(v) => setHero({ badge: v })} />
          <Field label="Tagline" value={h.tagline} onChange={(v) => setHero({ tagline: v })} />
          <Field label="Title — line 1" value={h.titleLine1} onChange={(v) => setHero({ titleLine1: v })} />
          <Field label="Title — line 2 (gold)" value={h.titleLine2} onChange={(v) => setHero({ titleLine2: v })} />
        </div>
        <TextArea label="Description" value={h.description} onChange={(v) => setHero({ description: v })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Main button" value={h.primaryButton} onChange={(v) => setHero({ primaryButton: v })} />
          <Field label="Second button" value={h.secondaryButton} onChange={(v) => setHero({ secondaryButton: v })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Field
              key={i}
              label={`Highlight ${i + 1}`}
              value={h.features[i] ?? ""}
              onChange={(v) => {
                const f = [...h.features];
                while (f.length < 3) f.push("");
                f[i] = v;
                setHero({ features: f });
              }}
            />
          ))}
        </div>
        <ImageField
          label="Teacher / hero picture"
          value={h.image}
          onChange={(v) => setHero({ image: v })}
          fallbackSrc={teacher}
          hint="A transparent PNG looks best."
        />
      </Section>

      <Section title="“Our Focus” cards">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Small heading" value={draft.focus.eyebrow} onChange={(v) => setDraft((d) => ({ ...d, focus: { ...d.focus, eyebrow: v } }))} />
          <Field label="Heading" value={draft.focus.title} onChange={(v) => setDraft((d) => ({ ...d, focus: { ...d.focus, title: v } }))} />
        </div>
        <div className="space-y-3">
          {draft.pillars.map((p, i) => (
            <div key={p.id} className="rounded-2xl border border-border p-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
                <label className="block">
                  <span className="text-sm text-muted-foreground">Icon</span>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl text-primary-foreground" style={{ background: "var(--gradient-gold)" }}>
                      <EduIcon name={p.icon} size={22} />
                    </span>
                    <select value={p.icon} onChange={(e) => updatePillar(i, { icon: e.target.value as SitePillar["icon"] })} className={`${inputCls} !mt-0`}>
                      {ICON_CHOICES.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </label>
                <Field label="Title" value={p.title} onChange={(v) => updatePillar(i, { title: v })} />
              </div>
              <TextArea label="Text" rows={2} value={p.text} onChange={(v) => updatePillar(i, { text: v })} />
              <RowActions
                onUp={() => setDraft((d) => ({ ...d, pillars: move(d.pillars, i, -1) }))}
                onDown={() => setDraft((d) => ({ ...d, pillars: move(d.pillars, i, 1) }))}
                onDelete={() => setDraft((d) => ({ ...d, pillars: d.pillars.filter((_, n) => n !== i) }))}
              />
            </div>
          ))}
          <button
            type="button"
            className={btnGhost}
            onClick={() =>
              setDraft((d) => ({ ...d, pillars: [...d.pillars, { id: uid(), icon: "book", title: "New card", text: "" }] }))
            }
          >
            + Add card
          </button>
        </div>
      </Section>

      <Section title="“Our Learners” section">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Small heading" value={draft.learners.eyebrow} onChange={(v) => setDraft((d) => ({ ...d, learners: { ...d.learners, eyebrow: v } }))} />
          <Field label="Heading" value={draft.learners.title} onChange={(v) => setDraft((d) => ({ ...d, learners: { ...d.learners, title: v } }))} />
        </div>
        <TextArea label="Text" value={draft.learners.text} onChange={(v) => setDraft((d) => ({ ...d, learners: { ...d.learners, text: v } }))} />
        <div className="grid gap-4 sm:grid-cols-2">
          {[studentA, studentB, studentC, studentD].map((fb, i) => (
            <ImageField
              key={i}
              label={`Round picture ${i + 1}`}
              value={draft.learners.avatars[i] ?? ""}
              round
              maxDim={600}
              fallbackSrc={fb}
              onChange={(v) =>
                setDraft((d) => {
                  const a = [...d.learners.avatars];
                  while (a.length < 4) a.push("");
                  a[i] = v;
                  return { ...d, learners: { ...d.learners, avatars: a } };
                })
              }
            />
          ))}
        </div>
      </Section>

      <Section title="Footer">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Academy name" value={draft.footer.name} onChange={(v) => setDraft((d) => ({ ...d, footer: { ...d.footer, name: v } }))} />
          <Field label="Line under the name" value={draft.footer.tagline} onChange={(v) => setDraft((d) => ({ ...d, footer: { ...d.footer, tagline: v } }))} />
        </div>
      </Section>
    </div>
  );
}

function RowActions({ onUp, onDown, onDelete }: { onUp: () => void; onDown: () => void; onDelete: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btnGhost} onClick={onUp} aria-label="Move up">↑ Up</button>
      <button type="button" className={btnGhost} onClick={onDown} aria-label="Move down">↓ Down</button>
      <button type="button" className={btnDanger} onClick={onDelete}>Delete</button>
    </div>
  );
}

/* ------------------------------- Quotes ------------------------------- */
export function QuotesEditor({ draft, setDraft }: Props) {
  const update = (i: number, patch: Partial<SiteQuote>) =>
    setDraft((d) => ({ ...d, quotes: d.quotes.map((q, n) => (n === i ? { ...q, ...patch } : q)) }));
  return (
    <Section title="Homepage quotes" hint="These rotate every few seconds in the “Words to Learn By” card. Remove all of them to hide the card.">
      <Field label="Card heading" value={draft.quotesEyebrow} onChange={(v) => setDraft((d) => ({ ...d, quotesEyebrow: v }))} />
      <div className="space-y-3">
        {draft.quotes.map((q, i) => (
          <div key={q.id} className="rounded-2xl border border-border p-3 space-y-3">
            <TextArea label={`Quote ${i + 1}`} rows={2} value={q.text} onChange={(v) => update(i, { text: v })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Author / source" value={q.author} onChange={(v) => update(i, { author: v })} />
              <Field label="Translation or note (optional)" value={q.sub} onChange={(v) => update(i, { sub: v })} />
            </div>
            <RowActions
              onUp={() => setDraft((d) => ({ ...d, quotes: move(d.quotes, i, -1) }))}
              onDown={() => setDraft((d) => ({ ...d, quotes: move(d.quotes, i, 1) }))}
              onDelete={() => setDraft((d) => ({ ...d, quotes: d.quotes.filter((_, n) => n !== i) }))}
            />
          </div>
        ))}
        <button
          type="button"
          className={btnGhost}
          onClick={() => setDraft((d) => ({ ...d, quotes: [...d.quotes, { id: uid(), text: "", author: "", sub: "" }] }))}
        >
          + Add quote
        </button>
      </div>
    </Section>
  );
}

/* ---------------------------- Look & images ---------------------------- */
export function StyleEditor({ draft, setDraft }: Props) {
  const t = draft.theme;
  const setTheme = (patch: Partial<SiteContent["theme"]>) => setDraft((d) => ({ ...d, theme: { ...d.theme, ...patch } }));

  const color = (label: string, key: "primary" | "background" | "foreground", fallback: string) => (
    <div className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="color"
          value={t[key] || fallback}
          onChange={(e) => setTheme({ [key]: e.target.value })}
          className="h-11 w-14 cursor-pointer rounded-lg border border-border bg-transparent p-1"
          aria-label={label}
        />
        <span className="text-xs font-mono text-muted-foreground">{t[key] || "original"}</span>
        {t[key] && (
          <button type="button" className="text-xs text-primary underline" onClick={() => setTheme({ [key]: "" })}>
            reset
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Section title="Colours, fonts & corners" hint="Applies across the whole website. “Reset” puts a colour back to the original design.">
        <div className="grid gap-5 sm:grid-cols-3">
          {color("Accent colour (gold)", "primary", "#e8b923")}
          {color("Page background", "background", "#16113f")}
          {color("Text colour", "foreground", "#fbf6e4")}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm text-muted-foreground">Heading font</span>
            <select value={t.headingFont} onChange={(e) => setTheme({ headingFont: e.target.value })} className={inputCls}>
              <option value="">Original (Cinzel)</option>
              {FONT_CHOICES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm text-muted-foreground">Body font</span>
            <select value={t.bodyFont} onChange={(e) => setTheme({ bodyFont: e.target.value })} className={inputCls}>
              <option value="">Original (Quicksand)</option>
              {FONT_CHOICES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="text-sm text-muted-foreground">
            Corner roundness: {t.radius === null ? "original" : `${t.radius.toFixed(2)} rem`}
          </span>
          <div className="mt-1 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={t.radius ?? 1}
              onChange={(e) => setTheme({ radius: Number(e.target.value) })}
              className="w-full accent-[var(--primary)]"
            />
            {t.radius !== null && (
              <button type="button" className="text-xs text-primary underline" onClick={() => setTheme({ radius: null })}>
                reset
              </button>
            )}
          </div>
        </label>
      </Section>

      <Section title="Tree of Knowledge page" hint="Heading and pictures of the student tree.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heading" value={draft.tree.title} onChange={(v) => setDraft((d) => ({ ...d, tree: { ...d.tree, title: v } }))} />
          <Field label="Sub-heading" value={draft.tree.subtitle} onChange={(v) => setDraft((d) => ({ ...d, tree: { ...d.tree, subtitle: v } }))} />
        </div>
        <ImageField
          label="Tree picture — desktop & tablet"
          value={draft.tree.desktopImage}
          fallbackSrc={treeImg}
          maxDim={2200}
          onChange={(v) => setDraft((d) => ({ ...d, tree: { ...d.tree, desktopImage: v } }))}
          hint="Landscape picture, about 1920 × 1200."
        />
        <ImageField
          label="Tree picture — phone"
          value={draft.tree.mobileImage}
          fallbackSrc={treeMobileImg}
          maxDim={1800}
          onChange={(v) => setDraft((d) => ({ ...d, tree: { ...d.tree, mobileImage: v } }))}
          hint="Tall picture, 941 × 1672 (same shape as the original). The original painting has 8 painted hooks for portraits; a new picture should leave similar space."
        />
      </Section>
    </div>
  );
}

/* --------------------------- New Joining page --------------------------- */
export function JoiningEditor({ draft, setDraft }: Props) {
  const j = draft.joining;
  const set = (patch: Partial<SiteJoining>) => setDraft((d) => ({ ...d, joining: { ...d.joining, ...patch } }));

  return (
    <div className="space-y-6">
      <Section title="Top picture & welcome" hint="The big picture and heading at the top of the New Joining page.">
        <ImageField
          label="Top picture (school gate)"
          value={j.heroImage}
          fallbackSrc={gateImg}
          maxDim={2000}
          onChange={(v) => set({ heroImage: v })}
          hint="Wide landscape picture, about 1920 × 1200."
        />
        <Field label="Heading over the picture" value={j.heroTitle} onChange={(v) => set({ heroTitle: v })} />
      </Section>

      <Section title="Teacher welcome" hint="The teacher card beside the form.">
        <ImageField
          label="Teacher picture"
          value={j.teacherImage}
          fallbackSrc={mediaUrl(teacherWelcomeAsset.url)}
          maxDim={1000}
          onChange={(v) => set({ teacherImage: v })}
          hint="A transparent PNG looks best."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teacher name" value={j.teacherName} onChange={(v) => set({ teacherName: v })} />
          <Field label="Role under the name" value={j.teacherRole} onChange={(v) => set({ teacherRole: v })} />
        </div>
        <TextArea label="Welcome message (speech bubble)" rows={2} value={j.welcomeMessage} onChange={(v) => set({ welcomeMessage: v })} />
      </Section>

      <Section title="Admission form text & advance fee">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Form heading" value={j.formTitle} onChange={(v) => set({ formTitle: v })} />
          <Field
            label="Advance amount (₹)"
            type="number"
            value={j.advanceAmount}
            onChange={(v) => set({ advanceAmount: Number(v) > 0 ? Number(v) : 0 })}
            hint="Shown on the form and used as the UPI payment amount."
          />
        </div>
        <TextArea
          label="Text under the heading"
          rows={2}
          value={j.formIntro}
          onChange={(v) => set({ formIntro: v })}
          hint="Type {amount} where the advance amount should appear."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Payment box heading" value={j.paymentTitle} onChange={(v) => set({ paymentTitle: v })} />
          <Field label="Submit button text" value={j.submitButton} onChange={(v) => set({ submitButton: v })} />
        </div>
      </Section>

      <Section title="Thank-you page" hint="Shown after a parent submits the form.">
        <Field label="Heading" value={j.successTitle} onChange={(v) => set({ successTitle: v })} />
        <TextArea label="Message" rows={2} value={j.successMessage} onChange={(v) => set({ successMessage: v })} />
        <ImageField
          label="Thank-you picture"
          value={j.successImage}
          fallbackSrc={teacher}
          maxDim={1000}
          onChange={(v) => set({ successImage: v })}
        />
      </Section>
    </div>
  );
}

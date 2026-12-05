import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { COLLECTIONS, firebase } from "@/lib/firebase";
import type { EduIconName } from "@/components/EduGraphics";

/* ------------------------------------------------------------------ */
/* Editable website content (stored in Firestore: site/content)        */
/* Anything the admin has not changed falls back to these defaults.    */
/* ------------------------------------------------------------------ */

export type SiteQuote = { id: string; text: string; author: string; sub: string };
export type SitePillar = { id: string; icon: EduIconName; title: string; text: string };

export type SiteTheme = {
  /** hex colours; empty string = keep the original look */
  primary: string;
  background: string;
  foreground: string;
  headingFont: string;
  bodyFont: string;
  /** corner roundness in rem; null = default */
  radius: number | null;
};

/** Text and pictures of the "New Joining" page (/admission) and its thank-you page. */
export type SiteJoining = {
  heroImage: string;
  heroTitle: string;
  teacherImage: string;
  teacherName: string;
  teacherRole: string;
  welcomeMessage: string;
  formTitle: string;
  /** "{amount}" is replaced by the advance amount. */
  formIntro: string;
  paymentTitle: string;
  submitButton: string;
  /** Advance paid by new joiners, in rupees. */
  advanceAmount: number;
  successTitle: string;
  successMessage: string;
  successImage: string;
};

export type SiteContent = {
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    tagline: string;
    description: string;
    primaryButton: string;
    secondaryButton: string;
    features: string[];
    image: string;
  };
  focus: { eyebrow: string; title: string };
  pillars: SitePillar[];
  quotesEyebrow: string;
  quotes: SiteQuote[];
  learners: { eyebrow: string; title: string; text: string; avatars: string[] };
  footer: { name: string; tagline: string };
  tree: { title: string; subtitle: string; desktopImage: string; mobileImage: string };
  joining: SiteJoining;
  theme: SiteTheme;
};

export const FONT_CHOICES = [
  "Cinzel",
  "Quicksand",
  "Playfair Display",
  "Poppins",
  "Nunito",
  "Merriweather",
  "Baloo 2",
  "Roboto",
] as const;

export const ICON_CHOICES: EduIconName[] = [
  "book", "calc", "language", "chart", "cap", "bulb", "atom", "pencil", "globe", "award", "users", "clock",
];

export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    badge: "1st – 5th Standard Tutorials",
    titleLine1: "INBA TUTORIAL",
    titleLine2: "ACADEMY",
    tagline: "“Learning Begins with Knowledge”",
    description:
      "Caring teachers, strong basics and regular progress reports — helping every child grow in knowledge, confidence and character.",
    primaryButton: "View the Student Profile",
    secondaryButton: "New Joining",
    features: ["Caring, experienced teaching", "Regular attendance tracking", "Progress you can see"],
    image: "",
  },
  focus: { eyebrow: "Our Focus", title: "Building Knowledge, Step by Step" },
  pillars: [
    { id: "p1", icon: "book", title: "Reading & Writing", text: "Strong foundations in reading fluency, handwriting and expression." },
    { id: "p2", icon: "calc", title: "Mathematics", text: "Concept-first Maths that builds speed, accuracy and confidence." },
    { id: "p3", icon: "language", title: "English & Tamil", text: "Language skills in both English and Tamil, from vocabulary to grammar." },
    { id: "p4", icon: "chart", title: "Progress Tracking", text: "Attendance, homework and performance visible on every student profile." },
  ],
  quotesEyebrow: "Words to Learn By",
  quotes: [
    { id: "q1", text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela", sub: "" },
    { id: "q2", text: "One child, one teacher, one book, one pen can change the world.", author: "Malala Yousafzai", sub: "" },
    { id: "q3", text: "The beautiful thing about learning is that no one can take it away from you.", author: "B. B. King", sub: "" },
    {
      id: "q4",
      text: "கேடில் விழுச்செல்வம் கல்வி யொருவற்கு மாடல்ல மற்றை யவை",
      author: "Thiruvalluvar · Thirukkural 400",
      sub: "Learning is the one imperishable wealth; all other riches are not true wealth.",
    },
  ],
  learners: {
    eyebrow: "Our Learners",
    title: "Every Student Grows on the Tree of Knowledge",
    text: "Each child has a profile with attendance, strengths, areas to focus on and monthly fee status — all in one place for parents.",
    avatars: ["", "", "", ""],
  },
  footer: { name: "INBA TUTORIAL ACADEMY", tagline: "Learning Begins with Knowledge · 1st – 5th Standard" },
  tree: {
    title: "The Tree of Knowledge",
    subtitle: "Every branch is a student. Tap a portrait to open their student profile.",
    desktopImage: "",
    mobileImage: "",
  },
  joining: {
    heroImage: "",
    heroTitle: "Welcome to Inba Academy",
    teacherImage: "",
    teacherName: "Inbhatamizhan",
    teacherRole: "Head Teacher",
    welcomeMessage: "Welcome! We're excited to have you join our learning family. ✨",
    formTitle: "Admission Form",
    formIntro: "Fill in details, pay the ₹{amount} advance via UPI and upload the screenshot.",
    paymentTitle: "Advance Payment",
    submitButton: "✨ Submit Admission",
    advanceAmount: 200,
    successTitle: "🎉 Thank You for Joining Inba Academy! 🎉",
    successMessage:
      "Your admission request has been received successfully. We will contact you soon. Welcome to our learning family!",
    successImage: "",
  },
  theme: { primary: "", background: "", foreground: "", headingFont: "", bodyFont: "", radius: null },
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);

/** Merges whatever is saved in Firestore over the defaults, field by field. */
export function mergeContent(raw: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  if (!isObj(raw)) return d;
  const hero = isObj(raw.hero) ? raw.hero : {};
  const focus = isObj(raw.focus) ? raw.focus : {};
  const learners = isObj(raw.learners) ? raw.learners : {};
  const footer = isObj(raw.footer) ? raw.footer : {};
  const tree = isObj(raw.tree) ? raw.tree : {};
  const theme = isObj(raw.theme) ? raw.theme : {};
  const joining = isObj(raw.joining) ? raw.joining : {};
  const avatars = Array.isArray(learners.avatars) ? learners.avatars.map((a) => str(a, "")) : [];

  return {
    hero: {
      badge: str(hero.badge, d.hero.badge),
      titleLine1: str(hero.titleLine1, d.hero.titleLine1),
      titleLine2: str(hero.titleLine2, d.hero.titleLine2),
      tagline: str(hero.tagline, d.hero.tagline),
      description: str(hero.description, d.hero.description),
      primaryButton: str(hero.primaryButton, d.hero.primaryButton),
      secondaryButton: str(hero.secondaryButton, d.hero.secondaryButton),
      features: Array.isArray(hero.features) ? hero.features.map((f) => str(f, "")) : d.hero.features,
      image: str(hero.image, ""),
    },
    focus: { eyebrow: str(focus.eyebrow, d.focus.eyebrow), title: str(focus.title, d.focus.title) },
    pillars: Array.isArray(raw.pillars)
      ? (raw.pillars as unknown[]).filter(isObj).map((p, i) => ({
          id: str(p.id, `p${i}`),
          icon: (ICON_CHOICES as string[]).includes(str(p.icon, "")) ? (p.icon as EduIconName) : "book",
          title: str(p.title, ""),
          text: str(p.text, ""),
        }))
      : d.pillars,
    quotesEyebrow: str(raw.quotesEyebrow, d.quotesEyebrow),
    quotes: Array.isArray(raw.quotes)
      ? (raw.quotes as unknown[]).filter(isObj).map((q, i) => ({
          id: str(q.id, `q${i}`),
          text: str(q.text, ""),
          author: str(q.author, ""),
          sub: str(q.sub, ""),
        }))
      : d.quotes,
    learners: {
      eyebrow: str(learners.eyebrow, d.learners.eyebrow),
      title: str(learners.title, d.learners.title),
      text: str(learners.text, d.learners.text),
      avatars: [0, 1, 2, 3].map((i) => avatars[i] ?? ""),
    },
    footer: { name: str(footer.name, d.footer.name), tagline: str(footer.tagline, d.footer.tagline) },
    tree: {
      title: str(tree.title, d.tree.title),
      subtitle: str(tree.subtitle, d.tree.subtitle),
      desktopImage: str(tree.desktopImage, ""),
      mobileImage: str(tree.mobileImage, ""),
    },
    joining: {
      heroImage: str(joining.heroImage, ""),
      heroTitle: str(joining.heroTitle, d.joining.heroTitle),
      teacherImage: str(joining.teacherImage, ""),
      teacherName: str(joining.teacherName, d.joining.teacherName),
      teacherRole: str(joining.teacherRole, d.joining.teacherRole),
      welcomeMessage: str(joining.welcomeMessage, d.joining.welcomeMessage),
      formTitle: str(joining.formTitle, d.joining.formTitle),
      formIntro: str(joining.formIntro, d.joining.formIntro),
      paymentTitle: str(joining.paymentTitle, d.joining.paymentTitle),
      submitButton: str(joining.submitButton, d.joining.submitButton),
      advanceAmount:
        typeof joining.advanceAmount === "number" && joining.advanceAmount > 0
          ? joining.advanceAmount
          : d.joining.advanceAmount,
      successTitle: str(joining.successTitle, d.joining.successTitle),
      successMessage: str(joining.successMessage, d.joining.successMessage),
      successImage: str(joining.successImage, ""),
    },
    theme: {
      primary: str(theme.primary, ""),
      background: str(theme.background, ""),
      foreground: str(theme.foreground, ""),
      headingFont: str(theme.headingFont, ""),
      bodyFont: str(theme.bodyFont, ""),
      radius: typeof theme.radius === "number" ? theme.radius : null,
    },
  };
}

/* ---------------------------- Firestore ---------------------------- */

let latest: SiteContent = DEFAULT_CONTENT;

export function subscribeSiteContent(cb: (c: SiteContent) => void, onError?: (e: unknown) => void) {
  let stop: (() => void) | undefined;
  let cancelled = false;
  void firebase()
    .then(({ db }) => {
      if (cancelled) return;
      stop = onSnapshot(
        doc(db, COLLECTIONS.site, "content"),
        (snap) => {
          latest = mergeContent(snap.exists() ? snap.data() : null);
          cb(latest);
        },
        (e) => onError?.(e),
      );
    })
    .catch((e) => onError?.(e));
  return () => {
    cancelled = true;
    stop?.();
  };
}

export async function saveSiteContent(content: SiteContent) {
  const { db } = await firebase();
  const clean = JSON.parse(JSON.stringify(content)) as Record<string, unknown>;
  await setDoc(doc(db, COLLECTIONS.site, "content"), { ...clean, updated_at: serverTimestamp() });
}

/** Live site content for any page. Starts from the last known value to avoid flicker. */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(latest);
  useEffect(() => subscribeSiteContent(setContent), []);
  return content;
}

/* ------------------------------ Theme ------------------------------ */

const HEX = /^#[0-9a-fA-F]{6}$/;
const fontStack = (name: string, fallback: string) =>
  (FONT_CHOICES as readonly string[]).includes(name) ? `"${name}", ${fallback}` : "";

export function themeCss(t: SiteTheme): string {
  const out: string[] = [];
  const root: string[] = [];
  if (HEX.test(t.primary)) {
    const p = t.primary;
    root.push(
      `--primary:${p}`,
      `--gold:${p}`,
      `--ring:${p}`,
      `--gradient-gold:linear-gradient(135deg,color-mix(in oklch,${p} 72%,white) 0%,${p} 100%)`,
      `--shadow-gold:0 10px 40px -10px color-mix(in oklch,${p} 55%,transparent)`,
    );
  }
  if (HEX.test(t.background)) {
    const b = t.background;
    root.push(
      `--background:${b}`,
      `--card:color-mix(in oklch,${b} 82%,white)`,
      `--muted:color-mix(in oklch,${b} 80%,white)`,
      `--input:color-mix(in oklch,${b} 80%,white)`,
      `--gradient-night:radial-gradient(ellipse at top,color-mix(in oklch,${b} 78%,white) 0%,${b} 60%,color-mix(in oklch,${b} 70%,black) 100%)`,
    );
  }
  if (HEX.test(t.foreground)) {
    root.push(`--foreground:${t.foreground}`, `--card-foreground:${t.foreground}`);
  }
  if (typeof t.radius === "number" && t.radius >= 0 && t.radius <= 3) root.push(`--radius:${t.radius}rem`);
  if (root.length) out.push(`:root{${root.join(";")}}`);

  const heading = fontStack(t.headingFont, "serif");
  if (heading) out.push(`h1,h2,h3,h4,.font-display{font-family:${heading} !important}`);
  const body = fontStack(t.bodyFont, "sans-serif");
  if (body) out.push(`html,body{font-family:${body}}`);
  return out.join("\n");
}

/** Renders the admin-chosen colours/fonts as a style tag (nothing if untouched). */
export function SiteTheme() {
  const { theme } = useSiteContent();
  const css = themeCss(theme);
  if (!css) return null;
  return <style id="site-theme" dangerouslySetInnerHTML={{ __html: css }} />;
}

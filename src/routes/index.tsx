import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Nav } from "@/components/Nav";
import teacher from "@/assets/teacher-character.png";
import studentA from "@/assets/student-a.png";
import studentB from "@/assets/student-b.png";
import studentC from "@/assets/student-c.png";
import studentD from "@/assets/student-d.png";
import { EduIcon, OpenBookIllustration, type EduIconName } from "@/components/EduGraphics";
import introVideo from "@/assets/book-opening.mp4.asset.json";
import introVideoLite from "@/assets/book-opening-web.mp4.asset.json";
import introPoster from "@/assets/book-opening-poster.jpg";
import { mediaUrl } from "@/lib/media";
import { useSiteContent, type SiteQuote } from "@/lib/site";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inba Tutorial Academy — Learning Begins with Knowledge" },
      {
        name: "description",
        content:
          "Inba Tutorial Academy — quality tutoring for children from 1st to 5th Standard. Build knowledge, confidence and a lifelong love of learning.",
      },
      { property: "og:title", content: "Inba Tutorial Academy — Learning Begins with Knowledge" },
      {
        property: "og:description",
        content:
          "Quality tutoring for children from 1st to 5th Standard. View student profiles and track progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const BACKDROP_SYMBOLS = [
  { t: "A B C", x: "6%", y: "16%", r: -8, s: "text-5xl" },
  { t: "1 2 3", x: "80%", y: "12%", r: 7, s: "text-5xl" },
  { t: "π", x: "88%", y: "54%", r: 0, s: "text-7xl" },
  { t: "+ − × ÷", x: "4%", y: "62%", r: 6, s: "text-4xl" },
  { t: "∑", x: "46%", y: "6%", r: 0, s: "text-6xl" },
  { t: "E = mc²", x: "62%", y: "88%", r: -5, s: "text-3xl" },
];

function QuoteCarousel({ quotes }: { quotes: SiteQuote[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (quotes.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % quotes.length), 7000);
    return () => window.clearInterval(t);
  }, [quotes.length]);
  const q = quotes[Math.min(i, quotes.length - 1)];
  if (!q) return null;
  return (
    <div>
      <div key={i} className="animate-quote-in min-h-[220px] sm:min-h-[170px]">
        <span aria-hidden className="font-display text-6xl leading-none text-primary/80">“</span>
        <blockquote className="-mt-4 font-display text-xl sm:text-3xl leading-snug text-foreground">
          {q.text}
        </blockquote>
        {q.sub && <p className="mt-2 text-sm sm:text-base italic text-foreground/75">{q.sub}</p>}
        <p className="mt-4 text-sm tracking-[0.2em] uppercase text-primary">— {q.author}</p>
      </div>
      <div className="mt-3 flex gap-0.5" role="tablist" aria-label="Choose quote">
        {quotes.map((_, n) => (
          <button
            key={n}
            role="tab"
            aria-selected={n === i}
            aria-label={`Quote ${n + 1}`}
            onClick={() => setI(n)}
            type="button"
            className="group flex h-8 items-center px-1"
          >
            <span
              className={`block h-2 rounded-full transition-all ${n === i ? "w-8 bg-primary" : "w-2 bg-foreground/30 group-hover:bg-foreground/60"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function Chip({ icon, label, className = "" }: { icon: EduIconName; label: string; className?: string }) {
  return (
    <div
      className={`absolute glass-gold !rounded-full px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-semibold text-foreground whitespace-nowrap ${className}`}
    >
      <span className="text-primary"><EduIcon name={icon} size={18} /></span>
      {label}
    </div>
  );
}

function HeroVisual({ image }: { image: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[480px] aspect-square">
      {/* glowing disc + rotating dashed orbit */}
      <div
        className="absolute inset-[7%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 38%, oklch(0.9 0.14 90 / 0.95) 0%, oklch(0.78 0.16 80 / 0.8) 38%, oklch(0.32 0.12 265 / 0.9) 100%)",
          boxShadow: "0 0 80px oklch(0.78 0.16 85 / 0.45), inset 0 0 40px oklch(1 0 0 / 0.25)",
        }}
      />
      <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/40 animate-spin-slow" />
      <div className="absolute inset-[3%] rounded-full border border-primary/25" />

      {/* teacher */}
      <img
        src={mediaUrl(image) ?? teacher}
        alt="Friendly teacher holding a book"
        className="absolute left-1/2 -translate-x-1/2 bottom-[4%] h-[92%] w-auto object-contain"
        style={{ filter: "drop-shadow(0 18px 30px oklch(0 0 0 / 0.45))" }}
      />

      {/* floating subject chips */}
      <Chip icon="book" label="Reading" className="left-[1%] top-[18%] animate-float-slow" />
      <Chip icon="calc" label="Maths" className="right-[1%] top-[30%] animate-float" />
      <Chip icon="language" label="English · தமிழ்" className="left-[2%] bottom-[16%] animate-float" />

      {/* floating icons */}
      <span className="absolute left-[40%] -top-[3%] text-primary animate-float-slow drop-shadow-[0_0_14px_oklch(0.82_0.17_85_/_0.9)]">
        <EduIcon name="cap" size={46} strokeWidth={1.6} />
      </span>
      <span className="absolute right-[6%] top-[8%] text-primary/90 animate-sparkle">
        <EduIcon name="bulb" size={34} />
      </span>
      <span className="absolute right-[2%] bottom-[22%] text-primary/90 animate-float-slow">
        <EduIcon name="atom" size={36} />
      </span>

      {/* student avatars */}
      <div className="absolute right-[4%] bottom-[2%] flex -space-x-3">
        {[studentA, studentB, studentC].map((src, n) => (
          <img
            key={n}
            src={src}
            alt=""
            className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover object-top bg-[#fff6d8] border-[3px] border-primary shadow-lg"
          />
        ))}
      </div>
    </div>
  );
}

function Landing() {
  const navigate = useNavigate();
  const site = useSiteContent();
  const { hero } = site;
  const [intro, setIntro] = useState(true);
  const [fading, setFading] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const endIntro = () => {
    if (fading) return;
    setFading(true);
    window.setTimeout(() => setIntro(false), 450);
  };

  useEffect(() => {
    if (!intro) return;
    // Kick playback off manually too — Safari/iOS can ignore the autoplay attribute.
    const v = videoRef.current;
    if (v) {
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          /* autoplay blocked — timers below still hand off to the page */
        });
      }
    }
    // Book finishes opening ~2s in — reveal the name instantly, then hand off to the page.
    const t1 = window.setTimeout(() => setShowTitle(true), 2000);
    const t2 = window.setTimeout(endIntro, 3500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro]);


  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* ===== Background: deep academic navy with notebook grid ===== */}
      <div className="fixed inset-0 z-0" style={{ background: "var(--gradient-night)" }} />
      <div className="fixed inset-0 z-0 edu-grid" aria-hidden />

      {/* ===== Intro book-opening video ===== */}
      {intro && (
        <div
          className="fixed inset-0 z-50 bg-background transition-opacity duration-500"
          style={{ opacity: fading ? 0 : 1 }}
        >
          <video
            ref={videoRef}
            poster={introPoster}
            autoPlay
            muted
            loop={false}
            playsInline
            disablePictureInPicture
            controls={false}
            preload="auto"
            onEnded={endIntro}
            onError={endIntro}
            onStalled={endIntro}
            className="h-full w-full object-cover"
          >
            <source src={mediaUrl(introVideo.url)} type='video/mp4; codecs="avc1.42E01E, mp4a.40.2"' />
            <source src={mediaUrl(introVideo.url)} type="video/mp4" />
            <source src={mediaUrl(introVideoLite.url)} type="video/mp4" />
            {/* Fallback for browsers that cannot play MP4 at all */}
            <img src={introPoster} alt="Storybook opening" className="h-full w-full object-cover" />
          </video>

          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/80" />

          {showTitle && (
            <div className="absolute inset-x-0 bottom-[18%] flex flex-col items-center px-6 text-center animate-zoom-in-fade">
              <h2 className="font-display text-2xl sm:text-5xl font-bold text-gold-glow drop-shadow-[0_4px_40px_oklch(0.82_0.17_85_/_0.85)]">
                {hero.titleLine1} {hero.titleLine2}
              </h2>
              <p className="mt-2 font-display italic text-sm sm:text-xl text-foreground/90">
                {hero.tagline}
              </p>
            </div>
          )}

          <button
            onClick={endIntro}
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] min-h-11 rounded-full border border-primary/50 px-5 py-2 text-xs uppercase tracking-[0.25em] text-primary backdrop-blur-md"
          >
            Skip
          </button>
        </div>
      )}

      <Nav />

      {/* ===================== HERO ===================== */}
      <main className="relative z-10">
        <section className="relative px-5 pt-28 sm:pt-32 pb-16 sm:pb-24">
          {/* faint educational symbols */}
          {BACKDROP_SYMBOLS.map((b) => (
            <span
              key={b.t}
              aria-hidden
              className={`pointer-events-none absolute font-display font-bold text-primary/[0.07] select-none ${b.s}`}
              style={{ left: b.x, top: b.y, transform: `rotate(${b.r}deg)` }}
            >
              {b.t}
            </span>
          ))}

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="text-center lg:text-left">
              <p className="inline-flex max-w-full items-center gap-2 rounded-full glass-gold !rounded-full px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-[0.25em] text-primary">
                <EduIcon name="cap" size={16} />
                {hero.badge}
              </p>

              <h1 className="mt-5 font-display text-[2rem] min-[380px]:text-4xl sm:text-6xl xl:text-7xl font-bold leading-[1.08] text-foreground">
                {hero.titleLine1}
                <span className="block text-gold-glow">{hero.titleLine2}</span>
              </h1>

              <p className="mt-5 font-display italic text-lg sm:text-2xl text-foreground/90">
                {hero.tagline}
              </p>

              <p className="mt-4 max-w-xl mx-auto lg:mx-0 text-foreground/75 text-sm sm:text-base leading-relaxed">
                {hero.description}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
                <button
                  onClick={() => navigate({ to: "/dashboard" })}
                  className="btn-knowledge inline-flex w-full sm:w-auto items-center justify-center gap-2 text-base sm:text-lg"
                >
                  {hero.primaryButton}
                  <span aria-hidden>→</span>
                </button>
                <Link
                  to="/admission"
                  className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center rounded-full border border-primary/60 px-7 py-3 text-sm sm:text-base font-bold text-primary hover:bg-primary/10 transition"
                >
                  {hero.secondaryButton}
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-foreground/70">
                {hero.features.filter(Boolean).map((t, n) => ({
                  i: (["users", "clock", "award"] as const)[n % 3],
                  t,
                })).map((f) => (
                  <span key={f.t} className="inline-flex items-center gap-2">
                    <span className="text-primary"><EduIcon name={f.i} size={18} /></span>
                    {f.t}
                  </span>
                ))}
              </div>
            </div>

            <HeroVisual image={hero.image} />
          </div>
        </section>

        {/* ===================== WHAT WE NURTURE ===================== */}
        <section className="relative px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.35em] text-primary">{site.focus.eyebrow}</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-foreground">
                {site.focus.title}
              </h2>
              <div className="mx-auto mt-4 h-1 w-20 rounded-full" style={{ background: "var(--gradient-gold)" }} />
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {site.pillars.map((p) => (
                <div
                  key={p.id}
                  className="glass-card p-6 transition hover:-translate-y-1 hover:border-primary/50"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-primary-foreground"
                    style={{ background: "var(--gradient-gold)", boxShadow: "var(--shadow-gold)" }}
                  >
                    <EduIcon name={p.icon} size={26} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/70">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===================== QUOTE ===================== */}
        {site.quotes.length > 0 && (
        <section className="relative px-5 py-12 sm:py-16">
          <div className="glass-card relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden p-7 sm:p-12 md:grid-cols-[1.2fr_0.8fr]">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full"
              style={{ background: "radial-gradient(circle, oklch(0.82 0.17 85 / 0.25), transparent 70%)" }}
            />
            <div className="relative">
              <p className="mb-4 text-xs uppercase tracking-[0.35em] text-primary">{site.quotesEyebrow}</p>
              <QuoteCarousel quotes={site.quotes} />
            </div>
            <OpenBookIllustration className="relative mx-auto w-full max-w-[340px] animate-float-slow" />
          </div>
        </section>
        )}

        {/* ===================== OUR LEARNERS ===================== */}
        <section className="relative px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-primary">{site.learners.eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-foreground">
              {site.learners.title}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-foreground/70">{site.learners.text}</p>

            <div className="mt-10 flex justify-center -space-x-4 sm:-space-x-5">
              {[studentA, studentB, studentC, studentD].map((fallback, n) => (
                <img
                  key={n}
                  src={mediaUrl(site.learners.avatars[n]) ?? fallback}
                  alt=""
                  loading="lazy"
                  className="h-20 w-20 sm:h-28 sm:w-28 rounded-full object-cover object-top bg-[#fff6d8] border-4 border-primary shadow-xl transition hover:-translate-y-2"
                  style={{ zIndex: 10 - n }}
                />
              ))}
            </div>

            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                onClick={() => navigate({ to: "/dashboard" })}
                className="btn-knowledge inline-flex w-full sm:w-auto items-center justify-center gap-2 text-base sm:text-lg"
              >
                {hero.primaryButton}
                <span aria-hidden>→</span>
              </button>
              <Link
                to="/admission"
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center rounded-full border border-primary/60 px-7 py-3 text-sm sm:text-base font-bold text-primary hover:bg-primary/10 transition"
              >
                {hero.secondaryButton}
              </Link>
            </div>
          </div>
        </section>

        {/* ===================== FOOTER ===================== */}
        <footer className="relative border-t border-primary/20 px-5 py-8 text-center">
          <p className="font-display text-sm tracking-[0.25em] text-primary">{site.footer.name}</p>
          <p className="mt-1 text-xs text-foreground/60">{site.footer.tagline}</p>
        </footer>
      </main>
    </div>
  );
}

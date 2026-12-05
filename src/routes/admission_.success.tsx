import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { KnowledgeBackground } from "@/components/KnowledgeBackground";
import { Nav } from "@/components/Nav";
import teacher from "@/assets/teacher-character.png";
import { mediaUrl } from "@/lib/media";
import { useSiteContent } from "@/lib/site";

export const Route = createFileRoute("/admission_/success")({
  head: () => ({
    meta: [
      { title: "Welcome to Inba Academy!" },
      { name: "description", content: "Your admission request has been received." },
      { property: "og:title", content: "Admission Received — Inba Academy" },
      {
        property: "og:description",
        content: "Your admission request has been received by Inba Academy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Success,
});

function Success() {
  const { joining } = useSiteContent();
  const confetti = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 2 + Math.random() * 2,
        color: ["#f4b400", "#ff6b6b", "#4ecdc4", "#a78bfa", "#f472b6"][i % 5],
      })),
    [],
  );

  useEffect(() => {
    const t = setTimeout(() => {}, 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <KnowledgeBackground variant="night" />
      <Nav />

      {/* Confetti */}
      <div className="pointer-events-none fixed inset-0 z-20">
        {confetti.map((c) => (
          <span
            key={c.id}
            className="absolute top-[-20px] w-2 h-3 rounded-sm"
            style={{
              left: `${c.left}%`,
              background: c.color,
              animation: `fall ${c.duration}s ${c.delay}s linear infinite`,
            }}
          />
        ))}
        <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(720deg); } }`}</style>
      </div>

      <main className="relative z-10 pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 max-w-3xl mx-auto text-center">
        <div className="animate-zoom-in-fade">
          <h1 className="font-display text-3xl sm:text-6xl font-bold text-gold-glow leading-tight">
            {joining.successTitle}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-foreground/90 max-w-xl mx-auto">
            {joining.successMessage}
          </p>
        </div>

        <img
          src={mediaUrl(joining.successImage) ?? teacher}
          alt="Teacher waving goodbye"
          className="mx-auto mt-8 sm:mt-10 max-h-56 sm:max-h-80 w-auto animate-bounce-slow"
          style={{ filter: "drop-shadow(0 20px 40px oklch(0 0 0 / 0.4))" }}
        />

        <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3">
          <Link to="/dashboard" className="btn-knowledge block">
            Explore the Tree
          </Link>
          <Link
            to="/"
            className="block min-h-11 px-6 py-3 rounded-full glass-card font-semibold hover:scale-105 transition"
          >
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}

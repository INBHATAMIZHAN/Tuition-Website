export function KnowledgeBackground({ variant = "night" }: { variant?: "night" | "forest" | "sky" }) {
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: (i * 37.19 + 11) % 100,
    top: (i * 61.73 + 7) % 100,
    size: 1 + ((i * 17) % 40) / 10,
    delay: ((i * 29) % 40) / 10,
    duration: 2 + ((i * 13) % 30) / 10,
  }));

  const bgStyle =
    variant === "forest"
      ? { background: "var(--gradient-forest)" }
      : variant === "sky"
        ? { background: "linear-gradient(180deg, oklch(0.55 0.15 235) 0%, oklch(0.75 0.12 90) 100%)" }
        : { background: "var(--gradient-night)" };

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={bgStyle}>
      {/* Radial glow */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 30%, oklch(0.55 0.22 285 / 0.4), transparent 60%), radial-gradient(ellipse 40% 40% at 80% 70%, oklch(0.78 0.16 85 / 0.25), transparent 60%)",
        }}
      />
      {/* Particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className={`absolute rounded-full animate-sparkle ${p.id >= 22 ? "hidden md:block" : ""}`}
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background:
              "radial-gradient(circle, oklch(0.95 0.15 85) 0%, oklch(0.82 0.17 85 / 0) 70%)",
            boxShadow: "0 0 8px oklch(0.82 0.17 85 / 0.9)",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
      {/* Floating butterflies (emoji as playful accent) */}
      {[..."🦋🦋🦋"].map((b, i) => (
        <span
          key={i}
          className="absolute text-2xl animate-float"
          style={{
            left: `${15 + i * 30}%`,
            top: `${20 + i * 20}%`,
            animationDelay: `${i * 1.5}s`,
            filter: "drop-shadow(0 0 10px oklch(0.82 0.17 85 / 0.6))",
          }}
        >
          {b}
        </span>
      ))}
    </div>
  );
}

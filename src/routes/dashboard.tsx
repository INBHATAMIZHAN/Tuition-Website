import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { KnowledgeBackground } from "@/components/KnowledgeBackground";
import { Nav } from "@/components/Nav";
import { fetchStudents, subscribeStudents, type Student } from "@/lib/students";
import { mediaUrl } from "@/lib/media";
import { useSiteContent } from "@/lib/site";
import { ART_H, ART_W, desktopPos, mobileSlot } from "@/lib/tree-layout";
import { DesktopOrnamentBody, MobileOrnament } from "@/components/TreeOrnaments";
import treeImg from "@/assets/knowledge-tree.jpg";
import treeMobileImg from "@/assets/tree-of-knowledge-mobile.jpg";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Tree of Students — Inba Academy" },
      {
        name: "description",
        content:
          "Explore every Inba Academy student on the Tree of Knowledge. Tap a portrait to open the profile.",
      },
      { property: "og:title", content: "Tree of Students — Inba Academy" },
      {
        property: "og:description",
        content: "Every student is a branch on the Tree of Knowledge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function MobileHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]">
      <div
        className="flex items-center justify-between gap-2 rounded-full pl-3 min-[380px]:pl-4 pr-2 h-[54px]"
        style={{
          background: "linear-gradient(180deg, rgba(92,56,10,0.92) 0%, rgba(52,30,4,0.94) 100%)",
          border: "2px solid #d99a1e",
          boxShadow:
            "0 6px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,225,140,0.6), inset 0 0 18px rgba(255,190,60,0.18)",
          backdropFilter: "blur(6px)",
        }}
      >
        <Link to="/" className="flex items-center gap-2 min-[380px]:gap-2.5 min-w-0">
          <span aria-hidden className="text-[26px] leading-none drop-shadow">📖</span>
          <span
            className="font-display font-bold tracking-wide whitespace-nowrap text-[15px] min-[380px]:text-[19px]"
            style={{ color: "#f5c542", textShadow: "0 1px 0 #7a4a00, 0 0 12px rgba(255,200,60,0.45)" }}
          >
            INBA ACADEMY
          </span>
        </Link>

        <div className="flex items-center gap-1 min-[380px]:gap-2 shrink-0">
          <Link
            to="/admission"
            className="inline-flex min-h-9 items-center rounded-full px-3 min-[380px]:px-3.5 py-1.5 text-[13px] font-bold whitespace-nowrap"
            style={{
              color: "#2b1700",
              background: "linear-gradient(180deg, #ffe24a 0%, #ffb800 100%)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.7)",
            }}
          >
            <span className="min-[380px]:hidden">Join</span>
            <span className="hidden min-[380px]:inline">New Joining</span>
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex flex-col items-center justify-center gap-[5px] w-11 h-11"
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="block h-[4px] w-7 rounded-full"
                style={{
                  background: "linear-gradient(180deg, #ffe24a 0%, #f0a800 100%)",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.5)",
                }}
              />
            ))}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="mt-2 ml-auto w-48 rounded-2xl p-2 flex flex-col"
          style={{
            background: "linear-gradient(180deg, rgba(92,56,10,0.96) 0%, rgba(52,30,4,0.97) 100%)",
            border: "2px solid #d99a1e",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
          }}
        >
          {[
            { to: "/", label: "Home" },
            { to: "/dashboard", label: "Students" },
            { to: "/admission", label: "New Joining" },
          ].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center px-4 rounded-xl text-sm font-semibold text-[#ffe9a8] hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function MobileTree({ students, isLoading }: { students?: Student[]; isLoading: boolean }) {
  const { tree } = useSiteContent();
  return (
    <div className="md:hidden relative w-full" style={{ background: "#2c4a12" }}>
      <MobileHeader />
      <div
        className="relative w-full overflow-hidden"
        style={{ containerType: "inline-size", aspectRatio: `${ART_W} / ${ART_H}` }}
      >
        <img
          src={mediaUrl(tree.mobileImage) ?? treeMobileImg}
          alt="Tree of Knowledge"
          width={ART_W}
          height={ART_H}
          className="absolute inset-0 w-full h-full select-none"
          draggable={false}
        />
        {isLoading ? (
          <p className="absolute inset-x-0 top-1/3 text-center font-semibold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
            Loading students…
          </p>
        ) : (
          students?.map((s, i) =>
            s.hidden ? null : <MobileOrnament key={s.id} student={s} index={i} slot={mobileSlot(s, i)} />,
          )
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const queryClient = useQueryClient();
  const { tree } = useSiteContent();
  const { data: students, isLoading } = useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
    staleTime: 0,
    refetchOnMount: "always",
  });

  useEffect(
    () =>
      subscribeStudents((latest) => {
        queryClient.setQueryData(["students"], latest);
      }),
    [queryClient],
  );

  return (
    <div className="relative min-h-dvh">
      <KnowledgeBackground variant="forest" />

      {/* Mobile: full-screen Tree of Knowledge, exactly like the design */}
      <MobileTree students={students} isLoading={isLoading} />

      {/* Desktop / tablet */}
      <div className="hidden md:block">
        <Nav />
      </div>

      <main className="hidden md:block relative z-10 pt-28 pb-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-gold-glow">
            {tree.title}
          </h1>
          <p className="mt-2 text-foreground/85 max-w-xl mx-auto">{tree.subtitle}</p>
        </div>

        {/* Desktop: ornaments hanging from the branches */}
        <div className="hidden md:block relative rounded-3xl overflow-hidden glass-card">
          <img
            src={mediaUrl(tree.desktopImage) ?? treeImg}
            alt="Tree of Knowledge holding student portraits"
            width={1920}
            height={1200}
            className="w-full h-[720px] lg:h-[860px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/60" />

          {isLoading ? (
            <p className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              Loading students…
            </p>
          ) : (
            students?.map((s, i) => {
              if (s.hidden) return null;
              const pos = desktopPos(s, i);
              return (
                <Link
                  key={s.id}
                  to="/student/$id"
                  params={{ id: s.id }}
                  className="group absolute -translate-x-1/2 flex flex-col items-center origin-top animate-sway"
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    animationDelay: `${i * 0.35}s`,
                  }}
                >
                  <DesktopOrnamentBody student={s} index={i} />
                </Link>
              );
            })
          )}
        </div>

        {/* New joining CTA */}
        <div className="mt-16 text-center">
          <Link
            to="/admission"
            className="inline-flex items-center gap-3 btn-knowledge animate-glow-pulse text-lg"
          >
            <span className="text-2xl">🎓</span>
            New Joining — Enter the Academy
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Tap to begin the admission process
          </p>
        </div>
      </main>
    </div>
  );
}


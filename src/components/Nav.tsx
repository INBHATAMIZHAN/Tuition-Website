import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";

const linkClass = "relative px-3 py-1.5 rounded-full transition hover:text-primary";
const activeClass =
  "text-primary after:absolute after:left-3 after:right-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[var(--gradient-gold)] after:shadow-[0_0_12px_oklch(0.82_0.17_85_/_0.9)]";

const LINKS = [
  { to: "/", label: "Home", exact: true },
  { to: "/dashboard", label: "Students", exact: false },
  { to: "/admission", label: "New Joining", exact: false },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Close the mobile menu whenever the page changes.
  useEffect(() => setOpen(false), [pathname]);

  // Close with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-[max(1rem,env(safe-area-inset-top))]">
      <nav
        aria-label="Main"
        className="glass-gold mx-auto max-w-7xl rounded-full pl-4 pr-2 sm:px-6 py-2 sm:py-3 flex items-center justify-between gap-2"
      >
        <Link to="/" className="flex min-w-0 items-center gap-2 group">
          <span className="text-2xl animate-float-slow" aria-hidden>
            📖
          </span>
          <span className="font-display text-[15px] min-[380px]:text-base sm:text-lg font-bold text-gold-glow whitespace-nowrap">
            Inba Academy
          </span>
        </Link>

        {/* Desktop / tablet links */}
        <div className="hidden md:flex items-center gap-1 text-sm">
          {LINKS.slice(0, 2).map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.exact }}
              activeProps={{ className: activeClass }}
              className={linkClass}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <Link
          to="/admission"
          className="hidden md:inline-flex btn-knowledge !py-1.5 !px-5 !text-sm shrink-0"
        >
          New Joining
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-[5px] rounded-full hover:bg-white/10"
        >
          <span
            className={`block h-[3px] w-6 rounded-full bg-primary transition-transform ${open ? "translate-y-[8px] rotate-45" : ""}`}
          />
          <span
            className={`block h-[3px] w-6 rounded-full bg-primary transition-opacity ${open ? "opacity-0" : ""}`}
          />
          <span
            className={`block h-[3px] w-6 rounded-full bg-primary transition-transform ${open ? "-translate-y-[8px] -rotate-45" : ""}`}
          />
        </button>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <div
          id="mobile-menu"
          className="md:hidden mx-auto mt-2 max-w-7xl glass-gold !bg-background/95 rounded-3xl p-2 flex flex-col animate-quote-in"
        >
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.exact }}
              activeProps={{ className: "text-primary bg-white/5" }}
              className="flex min-h-12 items-center rounded-2xl px-4 text-base font-semibold hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
          <Link to="/admission" className="btn-knowledge mt-2 block text-center">
            🎓 New Joining
          </Link>
        </div>
      )}
    </header>
  );
}

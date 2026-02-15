"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="select-none font-display text-lg tracking-wide text-white/90 hover:text-white"
          aria-label="NextPlay"
        >
          Início
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/backlog"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/80 shadow-[0_0_0_1px_rgba(255,255,255,.04)] hover:bg-white/[0.06] hover:text-white focus-visible:outline-none"
          >
            Backlog
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
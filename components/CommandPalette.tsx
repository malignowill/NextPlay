"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useBacklog } from "@/hooks/useBacklog";

type PaletteAction =
  | { kind: "nav"; label: string; hint?: string; run: () => void }
  | { kind: "game"; id: string; title: string; subtitle?: string };

function kbdHint(isMac: boolean) {
  return isMac ? "⌘ K" : "Ctrl K";
}

function isMacOS() {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform);
}

function cn(...v: Array<string | false | null | undefined>) {
  return v.filter(Boolean).join(" ");
}

function normalize(s: string) {
  return s.toLowerCase().trim();
}

export default function CommandPalette() {
  const router = useRouter();
  const { items, remove } = useBacklog() as any; // ajuste nomes se necessário

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const isMac = React.useMemo(() => isMacOS(), []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const meta = isMac ? e.metaKey : e.ctrlKey;

      if (meta && key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }

      if (!open) return;

      if (key === "escape") {
        e.preventDefault();
        setOpen(false);
      }

      if (key === "arrowdown") {
        e.preventDefault();
        setActiveIndex((i) => i + 1);
      }

      if (key === "arrowup") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }

      if (key === "enter") {
        e.preventDefault();
        const el = document.querySelector('[data-palette-item="true"][data-active="true"]') as HTMLElement | null;
        el?.click();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isMac]);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const navActions: PaletteAction[] = React.useMemo(() => {
    return [
      {
        kind: "nav",
        label: "Abrir Backlog",
        hint: "/backlog",
        run: () => {
          router.push("/backlog");
          setOpen(false);
        },
      },
    ];
  }, [router]);

  const filteredGames = React.useMemo(() => {
    const q = normalize(query);
    const list = (items ?? []) as Array<any>;

    if (!q) return list.slice(0, 8);

    return list
      .filter((g) => normalize(g.title ?? g.name ?? "").includes(q))
      .slice(0, 8);
  }, [items, query]);

  const results: PaletteAction[] = React.useMemo(() => {
    const gameActions: PaletteAction[] = filteredGames.map((g) => ({
      kind: "game",
      id: String(g.id),
      title: String(g.title ?? g.name ?? "Sem título"),
      subtitle: g.platform ? String(g.platform) : (g.status ? String(g.status) : undefined),
    }));

    if (query.trim()) return gameActions;
    return [...navActions, ...gameActions];
  }, [filteredGames, navActions, query]);

  React.useEffect(() => {
    setActiveIndex((i) => {
      const max = Math.max(0, results.length - 1);
      return Math.min(i, max);
    });
  }, [results.length]);

    function runRemove(id: string) {
    const ok = window.confirm("Remover este jogo do backlog?");
    if (!ok) return;
    remove?.(id);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        role="button"
        aria-label="Fechar"
        tabIndex={0}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen(false);
        }}
      ></div>
      <div className="relative mx-auto mt-24 w-[92vw] max-w-[720px]">
        <div className="rounded-2xl border border-white/10 bg-black/80 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_0_60px_rgba(120,80,255,0.12)]">
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <div className="h-2 w-2 rounded-full bg-white/70 shadow-[0_0_18px_rgba(255,255,255,0.35)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder="Buscar no backlog…"
              className="w-full bg-transparent text-sm text-white/90 outline-none placeholder:text-white/35"
            />
            <span className="rounded-md border border-white/10 px-2 py-1 text-[11px] text-white/50">
              {kbdHint(isMac)}
            </span>
          </div>

          <div className="max-h-[420px] overflow-auto p-2">
            {results.length === 0 ? (
              <div className="px-3 py-10 text-center text-sm text-white/40">
                Nada encontrado.
              </div>
            ) : (
              <ul className="space-y-1">
                {results.map((r, idx) => {
                  const active = idx === activeIndex;

                  if (r.kind === "nav") {
                    return (
                      <li key={`nav-${r.label}`}>
                        <button
                          data-palette-item="true"
                          data-active={active ? "true" : "false"}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={r.run}
                          className={cn(
                            "w-full rounded-xl px-3 py-2 text-left transition",
                            active ? "bg-white/8" : "hover:bg-white/5"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-white/85">{r.label}</div>
                            {r.hint ? (
                              <div className="text-xs text-white/35">{r.hint}</div>
                            ) : null}
                          </div>
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={`game-${r.id}`}>
                      <div
                        className={cn(
                          "rounded-xl px-3 py-2 transition",
                          active ? "bg-white/8" : "hover:bg-white/5"
                        )}
                        onMouseEnter={() => setActiveIndex(idx)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            data-palette-item="true"
                            data-active={active ? "true" : "false"}
                            onClick={() => {
                              router.push("/backlog");
                              setOpen(false);
                            }}
                            className="flex-1 text-left"
                          >
                            <div className="text-sm text-white/90">{r.title}</div>
                            {r.subtitle ? (
                              <div className="mt-0.5 text-xs text-white/40">{r.subtitle}</div>
                            ) : null}
                          </button>

                          <div className="flex items-center gap-1">
  <ActionPill danger label="Remover" onClick={() => runRemove(r.id)} />
</div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-white/35">
            <span>↑↓ navegar • Enter executar • Esc fechar</span>
            <span>NextPlay</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionPill(props: { label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={props.onClick}
      className={cn(
        "rounded-lg border px-2 py-1 text-[11px] transition",
        props.danger
          ? "border-red-500/20 bg-red-500/10 text-red-200/80 hover:bg-red-500/15"
          : "border-white/10 bg-white/5 text-white/60 hover:bg-white/8"
      )}
    >
      {props.label}
    </button>
  );
}










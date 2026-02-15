"use client";

import { useEffect, useMemo, useState } from "react";
import { useBacklog } from "../../hooks/useBacklog";

type PlatformBucket = "all" | "ps" | "xbox" | "nintendo" | "pc" | "other";

function cleanPlatform(input?: string) {
  return (input || "")
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bucketOf(platform?: string): PlatformBucket {
  const p = cleanPlatform(platform);
  if (!p) return "other";

  if (
    p.includes("playstation") ||
    p.includes("ps5") || p.includes("ps4") || p.includes("ps3") || p.includes("ps2") || p.includes("ps1") ||
    p.includes("ps ") || p === "ps" ||
    p.includes("vita") || p.includes("psp")
  ) return "ps";

  if (
    p.includes("xbox") ||
    p.includes("series x") || p.includes("series s") ||
    p.includes("xone") || p.includes("x one") ||
    p.includes("360")
  ) return "xbox";

  if (
    p.includes("nintendo") ||
    p.includes("switch") ||
    p.includes("wii u") || p.includes("wiiu") || p.includes("wii") ||
    p.includes("3ds") || p.includes("ds") ||
    p.includes("gamecube") ||
    p.includes("game boy") || p.includes("gba")
  ) return "nintendo";

  if (
    p === "pc" || p.includes(" pc ") || p.endsWith(" pc") || p.startsWith("pc ") ||
    p.includes("windows") ||
    p.includes("steam") ||
    p.includes("epic") ||
    p.includes("gog") ||
    p.includes("battle net") || p.includes("battlenet") ||
    p.includes("ubisoft") ||
    p.includes("ea app") || p.includes("origin")
  ) return "pc";

  return "other";
}

function labelOf(b: PlatformBucket) {
  if (b === "all") return "Todos";
  if (b === "ps") return "Playstation";
  if (b === "xbox") return "Xbox";
  if (b === "nintendo") return "Nintendo";
  if (b === "pc") return "PC";
  return "Outros";
}

export default function BacklogPage() {
  const { items, remove, setPlatform } = useBacklog();
  const [mounted, setMounted] = useState(false);

  const [q, setQ] = useState("");
  const [bucket, setBucket] = useState<PlatformBucket>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const filtered = useMemo(() => {
    let list = items;

    const query = q.trim().toLowerCase();
    if (query) {
      list = list.filter((it) => (it.name || "").toLowerCase().includes(query));
    }

    if (bucket !== "all") {
      list = list.filter((it) => bucketOf(it.platform) === bucket);
    }

    return list;
  }, [items, q, bucket]);

  const countLabel = mounted ? filtered.length : "—";

  const pillBase =
    "rounded-full border px-3 py-1.5 text-xs transition hover:-translate-y-[1px]";
  const pillOff =
    "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/15 hover:bg-white/[0.05]";
  const pillOn =
    "border-white/15 bg-white/10 text-white/90";

  const buckets: PlatformBucket[] = ["all", "ps", "xbox", "nintendo", "pc", "other"];

  const miniBtn =
    "rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/70 hover:border-white/15 hover:bg-white/[0.05]";

  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 pt-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Backlog</h1>

        <div className="text-sm opacity-70" suppressHydrationWarning>
          {countLabel} jogo(s)
        </div>
      </div>

      {!mounted ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/70">
          Carregando...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/70">
          Seu backlog está vazio.
        </div>
      ) : (
        <>
          <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar no backlog…"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white/90 outline-none placeholder:text-white/40 focus:border-white/20"
              />

              <button
                type="button"
                onClick={() => { setQ(""); setBucket("all"); }}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white/70 hover:border-white/15 hover:bg-white/[0.05] sm:w-44"
              >
                Limpar
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {buckets.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBucket(b)}
                  className={pillBase + " " + (bucket === b ? pillOn : pillOff)}
                >
                  {labelOf(b)}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/70">
              Nada encontrado com esses filtros.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((game) => (
                <div key={game.id} className="np-backlog-card np-backlog-row">
                  {game.coverUrl ? (
                    <img
                      className="np-backlog-cover"
                      src={game.coverUrl}
                      alt={game.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="np-backlog-cover" aria-hidden="true" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="np-backlog-title">{game.name}</div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {game.platform ? (
                        <div className="np-backlog-meta">{game.platform}</div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="np-backlog-meta opacity-60">Definir:</div>
                          <button className={miniBtn} type="button" onClick={() => setPlatform(game.id, "PlayStation")}>Playstation</button>
                          <button className={miniBtn} type="button" onClick={() => setPlatform(game.id, "Xbox")}>Xbox</button>
                          <button className={miniBtn} type="button" onClick={() => setPlatform(game.id, "Nintendo")}>Nintendo</button>
                          <button className={miniBtn} type="button" onClick={() => setPlatform(game.id, "PC")}>PC</button>
                          <button className={miniBtn} type="button" onClick={() => setPlatform(game.id, "Outros")}>Outros</button>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="np-backlog-remove"
                    onClick={() => remove(game.id)}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
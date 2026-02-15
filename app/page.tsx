"use client";

import { useEffect, useState } from "react";
import { BacklogButton } from "@/components/BacklogButton";

type Game = {
  id: number;
  name: string;
  releaseDate: string | null;
  platforms: string[];
  cover: string | null;
};

function formatDateBR(date: string | null) {
  if (!date) return "Sem data";
  try {
    return new Date(date).toLocaleDateString("pt-BR");
  } catch {
    return date;
  }
}

export default function Home() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Game[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      setError(null);
      return;
    }

    const t = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
        const data = await res.json();

        if (!data.ok) throw new Error(data.error || "Erro na busca");
        setResults(data.results ?? []);
      } catch (e: any) {
        setError(e.message || "Erro");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 sm:p-10 overflow-hidden relative">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        </div>

        <div className="relative">
          <div className="text-xs text-white/50 tracking-wider uppercase">Backlog</div>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight">
            NextPlay
          </h1>
          <p className="mt-3 text-white/60 max-w-2xl">
            Entre, busque seu jogo, adicione. Depois confira sua lista e organize por lançamento e horas.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex-1 rounded-2xl border border-white/10 bg-black/40 px-3 py-3 focus-within:border-white/20">
              <div className="text-[11px] text-white/50">Buscar jogo</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-white/35">⌕</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder='Ex: "GTA", "Elden Ring", "Forza"...'
                  className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                />
                {q.length > 0 ? (
                  <button
                    onClick={() => setQ("")}
                    className="rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/80 hover:bg-white/10 transition"
                  >
                    limpar
                  </button>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/70">
              
              <div className="mt-1 text-xs text-white/55">Buscar → Adicionar → Organizar</div>
            </div>
          </div>

          <div className="mt-4 text-xs text-white/45">
            {loading ? "Buscando..." : error ? `Erro: ${error}` : q.trim() ? `${results.length} resultados` : " "}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      {q.trim() === "" ? null : loading ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-white/70">
          Carregando resultados…
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="text-lg font-medium">Nada encontrado</div>
          <div className="text-white/60 text-sm mt-1">Tente outro termo.</div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((game) => (
            <div key={game.id} className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 hover:bg-white/[0.06] transition">
              <div className="flex gap-3">
                <div className="h-20 w-14 rounded-2xl bg-white/10 overflow-hidden shrink-0 border border-white/10">
                  {game.cover ? (
                    <img src={game.cover} alt={game.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-white/40 text-xs">Sem capa</div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{game.name}</div>
                  <div className="text-xs text-white/60 mt-1">{formatDateBR(game.releaseDate)}</div>

                  {game.platforms?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {game.platforms.slice(0, 4).map((p) => (
                        <span key={p} className="px-2 py-0.5 rounded-xl text-[11px] bg-white/10 text-white/80">
                          {p}
                        </span>
                      ))}
                      {game.platforms.length > 4 ? (
                        <span className="px-2 py-0.5 rounded-xl text-[11px] bg-white/10 text-white/60">
                          +{game.platforms.length - 4}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="text-xs text-white/35">#{game.id}</div>
                <BacklogButton
                  game={{
                    id: game.id,
                    name: game.name,
                    cover: game.cover,
                    released: game.releaseDate,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

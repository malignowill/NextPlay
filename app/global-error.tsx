"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-black text-white">
        <div className="mx-auto max-w-xl px-6 py-14">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-[0_0_60px_rgba(255,255,255,0.06)]">
            <div className="text-xs text-white/50">NextPlay</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              Algo quebrou
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Tenta recarregar a tela. Se continuar, me manda o erro completo.
            </p>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => reset()}
                className="rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/15 transition"
              >
                Tentar de novo
              </button>
              <button
                onClick={() => (location.href = "/")}
                className="rounded-xl border border-white/10 bg-transparent px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition"
              >
                Ir para Home
              </button>
            </div>

            {process.env.NODE_ENV !== "production" ? (
              <pre className="mt-6 max-h-56 overflow-auto rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-white/70">
                {String(error?.message || error)}
                {error?.digest ? `\n\ndigest: ${error.digest}` : ""}
              </pre>
            ) : null}
          </div>
        </div>
      </body>
    </html>
  );
}

"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type ToastType = "success" | "info" | "danger";

type Toast = {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
};

type ToastContextValue = {
  toast: (t: Omit<Toast, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function cls(type: ToastType) {
  if (type === "success") return "border-green-500/20 bg-green-500/10 text-green-100";
  if (type === "danger") return "border-red-500/20 bg-red-500/10 text-red-100";
  return "border-white/10 bg-white/10 text-white";
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Register Service Worker for PWA (safe + minimal)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    // Register on idle-ish
    const run = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // silent: PWA is additive; app still works without SW
        });
    };

    if ("requestIdleCallback" in window) {
      // @ts-expect-error - requestIdleCallback not in TS lib by default
      window.requestIdleCallback(run, { timeout: 1200 });
    } else {
      setTimeout(run, 250);
    }
  }, []);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const item: Toast = { id, ...t };

    setToasts((prev) => [item, ...prev].slice(0, 4));

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 2500);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fixed right-4 top-4 z-[9999] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={[
              "w-[320px] rounded-2xl border p-3 shadow-lg backdrop-blur",
              "animate-[toastIn_220ms_ease-out]",
              cls(t.type),
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.title}</div>
                {t.message ? <div className="mt-0.5 text-xs opacity-80">{t.message}</div> : null}
              </div>

              <button
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-2 py-1 text-xs hover:bg-white/10 transition"
                aria-label="Fechar"
                title="Fechar"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <style jsx global>{`
        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider />");
  return ctx;
}
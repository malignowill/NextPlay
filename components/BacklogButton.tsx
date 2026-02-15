"use client";

import { useBacklog } from "@/hooks/useBacklog";
import { useToast } from "@/components/ToastProvider";

type Props = {
  game: { id: number; name: string; cover?: string | null; released?: string | null };
};

export function BacklogButton({ game }: Props) {
  const { isInBacklog, add, remove, setHltb } = useBacklog();
  const { toast } = useToast();

  const inBacklog = isInBacklog(game.id);

  return (
    <button
      onClick={async () => {
        if (inBacklog) {
          remove(game.id);
          toast({ type: "danger", title: "Removido do backlog", message: game.name });
          return;
        }

        add(game);
        toast({ type: "success", title: "Adicionado ao backlog", message: game.name });

        // puxar HLTB do CSV local via /api/hltb
        try {
          const res = await fetch(`/api/hltb?name=${encodeURIComponent(game.name)}`);
          const data = await res.json();

          if (data?.ok) {
            setHltb(game.id, {
              main: typeof data.main === "number" ? data.main : null,
              extra: typeof data.extra === "number" ? data.extra : null,
              completionist: typeof data.completionist === "number" ? data.completionist : null,
            });

            if (typeof data.main === "number") {
              toast({ type: "info", title: "HowLongToBeat", message: `${game.name}: ~${data.main}h (main)` });
            }
          }
        } catch {
          // silencioso
        }
      }}
      className={[
        "px-3 py-2 rounded-xl text-sm font-medium transition",
        "border border-white/10",
        "active:scale-[0.98]",
        inBacklog ? "bg-white/10 hover:bg-white/15" : "bg-white text-black hover:bg-white/90",
      ].join(" ")}
    >
      {inBacklog ? "No backlog ✓" : "Adicionar"}
    </button>
  );
}

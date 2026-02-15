"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type BacklogItem,
  addToBacklog,
  loadBacklog,
  removeFromBacklog,
  saveBacklog,
  updatePlatform,
} from "../lib/backlog";

type UseBacklog = {
  items: BacklogItem[];
  count: number;
  isInBacklog: (id: unknown) => boolean;
  add: (item: any) => void;
  remove: (id: unknown) => void;
  setAll: (items: BacklogItem[]) => void;
  setPlatform: (id: unknown, platform: string) => void;
};

const SYNC_EVENT = "nextplay:backlog";

function normalizeId(id: unknown): string {
  if (typeof id === "string") return id;
  if (typeof id === "number" && Number.isFinite(id)) return String(id);
  if (typeof id === "bigint") return String(id);
  return "";
}

function emitSync() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function useBacklog(): UseBacklog {
  const [items, setItems] = useState<BacklogItem[]>(() => {
    if (typeof window === "undefined") return [];
    return loadBacklog();
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const refresh = () => setItems(loadBacklog());

    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== "nextplay.backlog") return;
      refresh();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(SYNC_EVENT, refresh);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(SYNC_EVENT, refresh);
    };
  }, []);

  const api = useMemo<UseBacklog>(() => {
    return {
      items,
      count: items.length,
      isInBacklog: (id) => {
        const key = normalizeId(id);
        if (!key) return false;
        return items.some((x) => x.id === key);
      },

      // read-modify-write no storage (evita estado stale entre botões)
      add: (item) => {
        const current = loadBacklog();
        const next = addToBacklog(current, item);
        saveBacklog(next);
        setItems(next);
        emitSync();
      },

      remove: (id) => {
        const current = loadBacklog();
        const next = removeFromBacklog(current, id);
        saveBacklog(next);
        setItems(next);
        emitSync();
      },

      setAll: (nextItems) => {
        const safe = Array.isArray(nextItems) ? nextItems : [];
        saveBacklog(safe);
        setItems(safe);
        emitSync();
      },

      setPlatform: (id, platform) => {
        const current = loadBacklog();
        const next = updatePlatform(current, id, platform);
        saveBacklog(next);
        setItems(next);
        emitSync();
      },
    };
  }, [items]);

  return api;
}
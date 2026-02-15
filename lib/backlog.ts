export type BacklogItem = {
  id: string;
  name: string;
  platform?: string;
  coverUrl?: string;
};

type BacklogStateV1 = {
  v: 1;
  updatedAt: number;
  items: BacklogItem[];
};

const STORAGE_KEY = "nextplay.backlog";
const MAX_ITEMS = 5000;

function safeJsonParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function normalizeString(s: unknown): string {
  if (typeof s === "string") {
    return s.replace(/\u0000/g, "").replace(/\s+/g, " ").trim();
  }
  if (typeof s === "number" && Number.isFinite(s)) return String(s);
  if (typeof s === "bigint") return String(s);
  return "";
}

function toSlug(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function hashHex(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h) ^ input.charCodeAt(i);
    h |= 0;
  }
  return (h >>> 0).toString(16);
}

function stableStringify(value: any, depth = 0): string {
  const MAX_DEPTH = 4;
  const MAX_KEYS = 60;

  if (value === null) return "null";
  const t = typeof value;

  if (t === "string") return JSON.stringify(value);
  if (t === "number" || t === "boolean" || t === "bigint") return String(value);
  if (t !== "object") return "\"\"";

  if (depth >= MAX_DEPTH) return "\"[maxdepth]\"";

  if (Array.isArray(value)) {
    const arr = value.slice(0, 20).map((v) => stableStringify(v, depth + 1));
    return "[" + arr.join(",") + "]";
  }

  const keys = Object.keys(value).sort().slice(0, MAX_KEYS);
  const parts: string[] = [];
  for (const k of keys) {
    const v = value[k];
    if (typeof v === "function") continue;
    parts.push(JSON.stringify(k) + ":" + stableStringify(v, depth + 1));
  }
  return "{" + parts.join(",") + "}";
}

function pickName(x: any): string {
  const keys = [
    "name",
    "title",
    "gameName",
    "game_name",
    "displayName",
    "nome",
    "slug",
    "originalName",
    "original_name",
  ];
  for (const k of keys) {
    const v = normalizeString(x?.[k]);
    if (v) return v;
  }
  for (const k of ["name", "title"]) {
    const v = normalizeString(x?.game?.[k]);
    if (v) return v;
  }
  return "";
}

function normalizePlatformString(p: unknown): string | undefined {
  const s = normalizeString(p);
  return s.length ? s : undefined;
}

function pickPlatformFromAny(x: any): string | undefined {
  const directKeys = [
    "platform",
    "platformName",
    "platform_name",
    "system",
    "console",
    "device",
    "store",
    "storefront",
    "platforms", // se vier string
  ];
  for (const k of directKeys) {
    const v = normalizePlatformString(x?.[k]);
    if (v) return v;
  }

  const objKeys = ["platform", "system", "console"];
  for (const k of objKeys) {
    const v = normalizePlatformString(x?.[k]?.name);
    if (v) return v;
  }

  const arrCandidates = [
    x?.platforms,
    x?.parent_platforms,
    x?.platform_list,
    x?.systems,
    x?.consoles,
  ];

  for (const arr of arrCandidates) {
    if (!Array.isArray(arr) || arr.length === 0) continue;

    const asString = normalizePlatformString(arr[0]);
    if (asString) return asString;

    const v1 = normalizePlatformString(arr[0]?.platform?.name);
    if (v1) return v1;

    const v2 = normalizePlatformString(arr[0]?.name);
    if (v2) return v2;
  }

  const g = x?.game;
  if (g) {
    const v =
      normalizePlatformString(g?.platform) ||
      normalizePlatformString(g?.platformName) ||
      normalizePlatformString(g?.platform?.name);
    if (v) return v;

    if (Array.isArray(g?.platforms) && g.platforms.length) {
      const v2 =
        normalizePlatformString(g.platforms[0]) ||
        normalizePlatformString(g.platforms[0]?.name) ||
        normalizePlatformString(g.platforms[0]?.platform?.name);
      if (v2) return v2;
    }
  }

  return undefined;
}

function pickCoverUrl(x: any): string | undefined {
  const direct = [
    x?.coverUrl,
    x?.cover,
    x?.image,
    x?.img,
    x?.background_image,
    x?.backgroundImage,
    x?.cover?.url,
    x?.images?.cover,
    x?.images?.thumbnail,
    x?.artwork,
  ];

  for (const v0 of direct) {
    const v = normalizeString(v0);
    if (v) return v;
  }
  return undefined;
}

function pickId(x: any): string {
  const keys = [
    "id",
    "gameId",
    "game_id",
    "igdbId",
    "igdb_id",
    "rawgId",
    "rawg_id",
    "steam_appid",
    "steamAppId",
    "appid",
    "appId",
    "slug",
    "key",
    "uid",
    "uuid",
  ];

  for (const k of keys) {
    const v = normalizeString(x?.[k]);
    if (v) return v;
  }

  for (const k of ["id", "igdbId", "steam_appid", "appid", "slug"]) {
    const v = normalizeString(x?.game?.[k]);
    if (v) return v;
  }

  return "";
}

function buildDeterministicId(x: any, name: string, platform?: string, coverUrl?: string): string {
  const n = name ? toSlug(name) : "unknown";
  const p = platform ? toSlug(platform) : "any";
  const c = coverUrl ? toSlug(coverUrl.slice(-70)) : "nocover";
  const signature = n + "|" + p + "|" + c + "|" + stableStringify(x);
  return "np-" + n + "-" + p + "-" + hashHex(signature);
}

function normalizeItem(x: any): BacklogItem | null {
  const platform = pickPlatformFromAny(x);
  const coverUrl = pickCoverUrl(x);

  const name = pickName(x);
  const rawId = pickId(x);

  const id = rawId ? rawId : buildDeterministicId(x, name, platform, coverUrl);
  const finalName = name ? name : ("Unknown " + hashHex(id).slice(0, 6));

  if (!id) return null;

  return { id, name: finalName, platform, coverUrl };
}

function normalizeStateV1(state: any): BacklogStateV1 {
  const itemsRaw = Array.isArray(state?.items) ? state.items : [];
  const items: BacklogItem[] = [];

  for (const it of itemsRaw) {
    const n = normalizeItem(it);
    if (n) items.push(n);
    if (items.length >= MAX_ITEMS) break;
  }

  return { v: 1, updatedAt: Date.now(), items };
}

export function loadBacklog(): BacklogItem[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  const parsedUnknown = safeJsonParse<unknown>(raw);
  if (Array.isArray(parsedUnknown)) {
    const migrated = normalizeStateV1({ items: parsedUnknown });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return migrated.items;
  }

  const parsed = safeJsonParse<BacklogStateV1>(raw);
  if (!parsed) return [];

  if (parsed.v === 1) {
    const normalized = normalizeStateV1(parsed);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized.items;
  }

  return [];
}

export function saveBacklog(items: BacklogItem[]): void {
  if (typeof window === "undefined") return;
  const state: BacklogStateV1 = normalizeStateV1({ items });
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addToBacklog(items: BacklogItem[], item: any): BacklogItem[] {
  const normalized = normalizeItem(item);
  if (!normalized) return items;

  const exists = items.some((x) => x.id === normalized.id);
  if (exists) return items;

  return [normalized, ...items];
}

export function removeFromBacklog(items: BacklogItem[], id: unknown): BacklogItem[] {
  const rid = normalizeString(id);
  if (!rid) return items;
  return items.filter((x) => x.id !== rid);
}

export function updatePlatform(items: BacklogItem[], id: unknown, platform: unknown): BacklogItem[] {
  const rid = normalizeString(id);
  const p = normalizeString(platform);
  if (!rid) return items;

  return items.map((it) => {
    if (it.id !== rid) return it;
    if (!p) {
      const { platform: _drop, ...rest } = it as any;
      return rest as BacklogItem;
    }
    return { ...it, platform: p };
  });
}
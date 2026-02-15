import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

type Row = {
  name: string;
  main: number | null;          // horas
  extra: number | null;         // horas
  completionist: number | null; // horas
};

let DB: Row[] | null = null;

function secToHours(s: string): number | null {
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round((n / 3600) * 10) / 10; // 1 casa decimal
}

function normalizeName(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\[\]\(\)\{\}:,.'!?\-_/\\+|]/g, " ")
    .replace(/\b(edition|deluxe|ultimate|definitive|goty|remastered|complete)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Similaridade simples (bom o suficiente pra backlog)
function score(query: string, candidate: string) {
  if (candidate === query) return 1000;
  if (candidate.includes(query)) return 500 + (query.length / candidate.length) * 100;
  // score por tokens em comum
  const qt = new Set(query.split(" "));
  const ct = new Set(candidate.split(" "));
  let hit = 0;
  for (const t of qt) if (ct.has(t)) hit++;
  return hit * 10;
}

function loadDbOnce() {
  if (DB) return DB;

  const file = path.join(process.cwd(), "data", "howlongtobeat_games.csv");
  const csv = fs.readFileSync(file, "utf8");

  const lines = csv.split(/\r?\n/).filter(Boolean);
  // header: "steam_id","game_name","comp_main","comp_plus","comp_100"
  const out: Row[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    // formato do scraper: "steam_id","game_name","comp_main","comp_plus","comp_100"
    // game_name pode conter vírgulas, então vamos extrair por regex de CSV com aspas
    const m = line.match(/^"[^"]*","(.*)","([^"]*)","([^"]*)","([^"]*)"$/);
    if (!m) continue;

    const gameName = m[1].replace(/""/g, '"'); // caso apareça aspas duplas escapadas
    const compMain = m[2];
    const compPlus = m[3];
    const comp100 = m[4];

    out.push({
      name: gameName,
      main: secToHours(compMain),
      extra: secToHours(compPlus),
      completionist: secToHours(comp100),
    });
  }

  DB = out;
  return DB;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = (searchParams.get("name") ?? "").trim();
  if (!name) return NextResponse.json({ ok: false, error: "Missing name" }, { status: 400 });

  try {
    const db = loadDbOnce();
    const q = normalizeName(name);

    let best: Row | null = null;
    let bestScore = -1;

    for (const row of db) {
      const c = normalizeName(row.name);
      const s = score(q, c);
      if (s > bestScore) {
        bestScore = s;
        best = row;
      }
    }

    // Se a match for ruim demais, considera not found
    if (!best || bestScore < 10) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      title: best.name,
      main: best.main,
      extra: best.extra,
      completionist: best.completionist,
      source: "local_csv",
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "HLTB local error" }, { status: 500 });
  }
}

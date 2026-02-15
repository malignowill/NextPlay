import { NextResponse } from "next/server";

export const runtime = "nodejs";

let cached: { token: string; exp: number } | null = null;

async function getToken() {
  const now = Date.now();
  if (cached && cached.exp > now + 60_000) return cached.token;

  const clientId = process.env.TWITCH_CLIENT_ID?.trim();
  const clientSecret = process.env.TWITCH_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) throw new Error("Missing TWITCH credentials");

  const body = new URLSearchParams();
  body.set("client_id", clientId);
  body.set("client_secret", clientSecret);
  body.set("grant_type", "client_credentials");

  const r = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  if (!r.ok) throw new Error("Token request failed: " + (await r.text()));

  const data = await r.json();
  cached = { token: data.access_token, exp: now + (data.expires_in ?? 0) * 1000 };
  return cached.token;
}

function coverUrl(imageId?: string) {
  if (!imageId) return null;
  return `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    if (!q) {
      return NextResponse.json({ ok: false, error: "Use /api/search?q=nome-do-jogo" }, { status: 400 });
    }

    const token = await getToken();
    const clientId = process.env.TWITCH_CLIENT_ID!.trim();

    const body = `
      search "${q.replaceAll('"', '\\"')}";
      fields id, name, first_release_date, cover.image_id, platforms.name;
      where version_parent = null;
      limit 10;
    `.trim();

    const res = await fetch("https://api.igdb.com/v4/games", {
      method: "POST",
      headers: {
        "Client-ID": clientId,
        Authorization: `Bearer ${token}`,
        "Content-Type": "text/plain",
        Accept: "application/json",
      },
      body,
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "IGDB request failed", status: res.status, details: await res.text() },
        { status: 502 }
      );
    }

    const data = (await res.json()) as any[];

    const results = data.map((g) => ({
      id: g.id,
      name: g.name,
      releaseDate: g.first_release_date ? new Date(g.first_release_date * 1000).toISOString().slice(0, 10) : null,
      platforms: (g.platforms ?? []).map((p: any) => p?.name).filter(Boolean),
      cover: coverUrl(g.cover?.image_id),
    }));

    return NextResponse.json({ ok: true, query: q, results });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "unknown" }, { status: 500 });
  }
}

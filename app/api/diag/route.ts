import { NextResponse } from "next/server";

export async function GET() {
  const id = process.env.TWITCH_CLIENT_ID ?? "";
  const secret = process.env.TWITCH_CLIENT_SECRET ?? "";

  return NextResponse.json({
    ok: true,
    clientIdLen: id.length,
    secretLen: secret.length,
    clientIdLast4: id.slice(-4),
    secretLast4: secret.slice(-4),
    hasQuotesInSecret: secret.includes('"') || secret.includes("'"),
    hasSpacesInSecret: secret.includes(" "),
  });
}

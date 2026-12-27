import { NextResponse } from "next/server";
import { createSession, verifyCredentials, isSameOrigin } from "../../../../lib/auth";

export const runtime = "nodejs";

// Local instance throttle (supplement with an infrastructure-level rate limit in production).
const failures = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60 * 1000;
const MAX_FAILURES = 6;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false, message: "Akses ditolak." }, { status: 403 });

  const now = Date.now();
  for (const [key, item] of failures) if (item.until <= now) failures.delete(key);
  const client = (request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "local").trim();
  const previous = failures.get(client);
  if (previous && previous.count >= MAX_FAILURES) {
    return NextResponse.json({ success: false, message: "Terlalu banyak percobaan. Coba lagi nanti." }, { status: 429 });
  }
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body.username !== "string" || typeof body.password !== "string") {
      return NextResponse.json({ success: false, message: "Username dan password wajib diisi." }, { status: 400 });
    }
    const ok = await verifyCredentials(body.username.trim(), body.password);
    if (!ok) {
      if (failures.size < 10000 || previous) {
        failures.set(client, { count: (previous?.count ?? 0) + 1, until: previous?.until ?? now + WINDOW });
      }
      return NextResponse.json({ success: false, message: "Username atau password salah." }, { status: 401 });
    }
    failures.delete(client);
    await createSession(body.rememberMe === true);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Login failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ success: false, message: "Konfigurasi login belum siap. Hubungi admin." }, { status: 500 });
  }
}

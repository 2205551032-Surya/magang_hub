import { NextResponse } from "next/server";
import { getPrisma } from "../../../lib/prisma";
import { parseActivityId, serializeActivity, validateActivity } from "../../../lib/activity";
import { isAdmin, isSameOrigin } from "../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cursorDate = url.searchParams.get("beforeDate");
  const cursorId = url.searchParams.get("beforeId");
  const id = cursorId ? parseActivityId(cursorId) : null;
  const date = cursorDate ? new Date(`${cursorDate}T00:00:00.000Z`) : null;
  if ((cursorId || cursorDate) && (!id || !date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== cursorDate)) {
    return NextResponse.json({ message: "Posisi halaman tidak valid." }, { status: 400 });
  }
  try {
    const rows = await getPrisma().activity.findMany({
      orderBy: [{ date: "desc" }, { id: "desc" }],
      ...(date && id ? { where: { OR: [{ date: { lt: date } }, { date, id: { lt: id } }] } } : {}),
      take: 6,
    });
    return NextResponse.json({
      activities: rows.slice(0, 5).map(serializeActivity),
      hasMore: rows.length > 5,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Cannot list activities", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ message: "Gagal memuat kegiatan." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ message: "Silakan login kembali." }, { status: 401 });
  const input = validateActivity(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: input.message }, { status: 400 });
  try {
    const row = await getPrisma().activity.create({ data: input.data });
    return NextResponse.json({ activity: serializeActivity(row) }, { status: 201 });
  } catch (error) {
    console.error("Cannot create activity", error);
    return NextResponse.json({ message: "Gagal menyimpan kegiatan." }, { status: 500 });
  }
}

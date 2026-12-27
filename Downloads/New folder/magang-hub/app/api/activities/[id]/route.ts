import { NextResponse } from "next/server";
import { getPrisma } from "../../../../lib/prisma";
import { parseActivityId, serializeActivity, validateActivity } from "../../../../lib/activity";
import { isAdmin, isSameOrigin } from "../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ message: "Silakan login kembali." }, { status: 401 });
  const id = parseActivityId((await params).id);
  if (!id) return NextResponse.json({ message: "ID kegiatan tidak valid." }, { status: 400 });
  const input = validateActivity(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: input.message }, { status: 400 });
  try {
    const result = await getPrisma().activity.updateMany({ where: { id }, data: input.data });
    if (!result.count) return NextResponse.json({ message: "Kegiatan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ activity: serializeActivity({ id, ...input.data }) });
  } catch (error) {
    console.error("Cannot update activity", error);
    return NextResponse.json({ message: "Gagal memperbarui kegiatan." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ message: "Silakan login kembali." }, { status: 401 });
  const id = parseActivityId((await params).id);
  if (!id) return NextResponse.json({ message: "ID kegiatan tidak valid." }, { status: 400 });
  try {
    const result = await getPrisma().activity.deleteMany({ where: { id } });
    if (!result.count) return NextResponse.json({ message: "Kegiatan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cannot delete activity", error);
    return NextResponse.json({ message: "Gagal menghapus kegiatan." }, { status: 500 });
  }
}

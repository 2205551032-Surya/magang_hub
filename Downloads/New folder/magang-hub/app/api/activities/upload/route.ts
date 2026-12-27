import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { isAdmin, isSameOrigin } from "../../../../lib/auth";

export const runtime = "nodejs";
const MAX_BYTES = 3 * 1024 * 1024;
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ message: "Silakan login kembali." }, { status: 401 });
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ message: "Storage belum dikonfigurasi. Gunakan URL gambar." }, { status: 503 });

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BYTES + 65536) return NextResponse.json({ message: "Ukuran gambar maksimal 3 MB." }, { status: 413 });

  try {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_BYTES || !extensions[file.type]) {
      return NextResponse.json({ message: "Pilih gambar JPG, PNG, atau WebP maksimal 3 MB." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const headerMatches =
      (file.type === "image/jpeg" && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) ||
      (file.type === "image/png" && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      (file.type === "image/webp" && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP");
    if (!headerMatches) return NextResponse.json({ message: "Isi file bukan gambar yang didukung." }, { status: 400 });
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const bucket = process.env.SUPABASE_ACTIVITY_BUCKET || "kegiatan";
    const path = `${randomUUID()}.${extensions[file.type]}`;
    const storage = supabase.storage.from(bucket);
    const { error } = await storage.upload(path, buffer, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data } = storage.getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl }, { status: 201 });
  } catch (error) {
    console.error("Cannot upload activity image", error);
    return NextResponse.json({ message: "Gagal mengunggah gambar. Periksa bucket Storage." }, { status: 500 });
  }
}

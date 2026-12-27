import { NextResponse } from "next/server";
import { logout, isSameOrigin } from "../../../../lib/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  await logout();
  return NextResponse.json({ success: true });
}

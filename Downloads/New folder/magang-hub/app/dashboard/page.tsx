import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/auth";
import { getPrisma } from "../../lib/prisma";
import { serializeActivity, type ActivityData } from "../../lib/activity";
import DashboardClient from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!(await isAdmin())) redirect("/login");
  let activities: ActivityData[] = [];
  let errorMessage = "";
  try {
    const rows = await getPrisma().activity.findMany({
      orderBy: [{ date: "desc" }, { id: "desc" }],
    });
    activities = rows.map(serializeActivity);
  } catch (error) {
    console.error("Cannot load dashboard", error);
    errorMessage = "Gagal mengambil data dari Supabase. Periksa koneksi database, lalu muat ulang halaman.";
  }
  return <DashboardClient initialActivities={activities} initialError={errorMessage} />;
}

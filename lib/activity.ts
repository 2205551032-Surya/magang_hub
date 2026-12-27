export type ActivityData = {
  id: number;
  image: string;
  title: string;
  description: string;
  date: string;
};

export type ActivityInput = Omit<ActivityData, "id">;

export function serializeActivity(activity: Omit<ActivityData, "date"> & { date: Date }): ActivityData {
  return {
    id: activity.id,
    image: activity.image,
    title: activity.title,
    description: activity.description,
    date: activity.date.toISOString().slice(0, 10),
  };
}

export function formatActivityDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${date.slice(0, 10)}T00:00:00.000Z`));
}

export function parseActivityId(value: string) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export function validateActivity(input: unknown):
  | { success: true; data: { title: string; description: string; image: string; date: Date } }
  | { success: false; message: string } {
  if (!input || typeof input !== "object") return { success: false, message: "Data tidak valid." };
  const values = input as Record<string, unknown>;
  const title = typeof values.title === "string" ? values.title.trim() : "";
  const description = typeof values.description === "string" ? values.description.trim() : "";
  const image = typeof values.image === "string" ? values.image.trim() : "";
  const date = typeof values.date === "string" ? values.date.trim() : "";
  if (!title || title.length > 200) return { success: false, message: "Judul wajib diisi, maksimal 200 karakter." };
  if (!description || description.length > 20000) return { success: false, message: "Deskripsi wajib diisi, maksimal 20.000 karakter." };
  let validImage = false;
  if (image.startsWith("/") && !image.startsWith("//") && !image.includes("\\")) {
    validImage = true;
  } else {
    try { validImage = new URL(image).protocol === "https:"; } catch { /* Invalid URL. */ }
  }
  if (!validImage || image.length > 2000) return { success: false, message: "Gunakan URL gambar HTTPS atau path gambar lokal yang valid." };
  const actualDate = new Date(`${date}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(actualDate.getTime()) || actualDate.toISOString().slice(0, 10) !== date || Number(date.slice(0, 4)) < 1) {
    return { success: false, message: "Tanggal kegiatan tidak valid." };
  }
  return { success: true, data: { title, description, image, date: actualDate } };
}

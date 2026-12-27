"use client";

import { useMemo, useState, useRef, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import {
  CalendarDays, ChevronLeft, ChevronRight, ExternalLink, ImagePlus, LayoutGrid,
  LoaderCircle, LogOut, Pencil, Plus, Search, Trash2, X, CheckCircle2, AlertCircle,
} from "lucide-react";
import ActivityImage from "../components/activity-image";
import { formatActivityDate, type ActivityData, type ActivityInput } from "../../lib/activity";

const PAGE_SIZE = 10;
const initialForm = (): ActivityInput => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Makassar",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value || "";
  return { title: "", description: "", image: "", date: `${get("year")}-${get("month")}-${get("day")}` };
};
const sortNewest = (rows: ActivityData[]) =>
  [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

const inputClass = "w-full rounded-xl border border-white/10 bg-[#101012] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-orange-400/70 disabled:opacity-50";
const secondaryClass = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/5 disabled:opacity-50";
const primaryClass = "inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50";

async function readResponse(response: Response) {
  const data = await response.json().catch(() => null);
  if (response.status === 401) {
    // Clear any client route cache after the server session ends.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
    throw new Error("Sesi telah berakhir.");
  }
  if (!response.ok) throw new Error(data?.message || "Permintaan gagal. Silakan coba kembali.");
  return data;
}

export default function DashboardClient({
  initialActivities,
  initialError = "",
}: {
  initialActivities: ActivityData[];
  initialError?: string;
}) {
  const [activities, setActivities] = useState(initialActivities);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<ActivityInput | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ActivityData | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const editor = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return activities.filter((activity) => !term || `${activity.title} ${activity.description} ${activity.date} ${formatActivityDate(activity.date)}`.toLowerCase().includes(term));
  }, [activities, query]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const displayed = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const disabled = busy || uploading || loggingOut;

  function openForm(activity?: ActivityData) {
    setError("");
    setNotice("");
    setEditingId(activity?.id ?? null);
    setForm(activity
      ? { title: activity.title, description: activity.description, image: activity.image, date: activity.date }
      : initialForm());
    window.requestAnimationFrame(() => editor.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function closeForm() {
    if (disabled) return;
    setForm(null);
    setEditingId(null);
    setError("");
  }

  const update = (field: keyof ActivityInput, value: string) =>
    setForm((previous) => previous ? { ...previous, [field]: value } : previous);

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !form || disabled) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      setError("Gunakan gambar JPG, PNG, atau WebP dengan ukuran maksimal 3 MB.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const data = await readResponse(await fetch("/api/activities/upload", { method: "POST", body }));
      update("image", data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || disabled) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editingId ? `/api/activities/${editingId}` : "/api/activities", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const { activity } = await readResponse(response);
      setActivities((previous) => sortNewest([...previous.filter((item) => item.id !== activity.id), activity]));
      setNotice(editingId ? "Kegiatan berhasil diperbarui." : "Kegiatan berhasil ditambahkan.");
      setForm(null);
      setEditingId(null);
      setPage(1);
      setQuery("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kegiatan.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleteTarget || disabled) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await readResponse(await fetch(`/api/activities/${deleteTarget.id}`, { method: "DELETE" }));
      setActivities((previous) => previous.filter((activity) => activity.id !== deleteTarget.id));
      setNotice("Kegiatan berhasil dihapus.");
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus kegiatan.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (disabled) return;
    setLoggingOut(true);
    setError("");
    try {
      await readResponse(await fetch("/api/auth/logout", { method: "POST" }));
      // Clear any client route cache after logout.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal keluar.");
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white [color-scheme:dark]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#141316]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link href="/dashboard" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">Magang<span className="text-orange-400">Hub.</span></Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/#activities" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-zinc-400 hover:text-white sm:px-3 sm:text-sm"><ExternalLink size={15} /><span className="hidden sm:inline">Lihat website</span><span className="sm:hidden">Website</span></Link>
            <button type="button" onClick={signOut} disabled={disabled} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-red-400/40 hover:text-red-300 disabled:opacity-50">{loggingOut ? <LoaderCircle size={16} className="animate-spin" /> : <LogOut size={16} />} <span>Keluar</span></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-orange-400">Dashboard Admin</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Kelola Kegiatan</h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-400">Tambah, ubah, dan publikasikan berita kegiatan MagangHub.</p>
          </div>
          <button type="button" disabled={disabled || Boolean(form)} onClick={() => openForm()} className={primaryClass}><Plus size={18} /> Tambah kegiatan</button>
        </div>

        <div className="mb-7 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#141316] p-5">
            <div><p className="text-sm text-zinc-400">Total kegiatan</p><p className="mt-2 text-3xl font-bold tabular-nums">{activities.length}</p></div>
            <div className="rounded-xl border border-orange-400/20 bg-orange-500/10 p-3 text-orange-400"><LayoutGrid size={24} strokeWidth={1.8} /></div>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#141316] p-5">
            <div><p className="text-sm text-zinc-400">Tanggal kegiatan terbaru</p><p className="mt-2 text-xl font-bold">{activities[0] ? formatActivityDate(activities[0].date) : "Belum ada"}</p></div>
            <div className="rounded-xl border border-orange-400/20 bg-orange-500/10 p-3 text-orange-400"><CalendarDays size={24} strokeWidth={1.8} /></div>
          </div>
        </div>

        {notice && <div role="status" className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300"><CheckCircle2 size={18} className="shrink-0" /><span className="flex-1">{notice}</span><button type="button" aria-label="Tutup notifikasi" onClick={() => setNotice("")}><X size={16} /></button></div>}
        {error && !form && !deleteTarget && <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300"><AlertCircle size={18} className="shrink-0" /><span className="flex-1">{error}</span><button type="button" aria-label="Tutup pesan" onClick={() => setError("")}><X size={16} /></button></div>}

        {form && (
          <div ref={editor} className="mb-7 scroll-mt-24 overflow-hidden rounded-2xl border border-orange-500/30 bg-[#141316]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
              <h2 className="font-semibold">{editingId ? "Edit kegiatan" : "Tambah kegiatan"}</h2>
              <button type="button" onClick={closeForm} disabled={disabled} aria-label="Tutup form" className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white disabled:opacity-50"><X size={20} /></button>
            </div>
            <form onSubmit={save} className="p-5 sm:p-6">
              {error && <p role="alert" className="mb-5 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
              <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                <div className="space-y-5">
                  <label className="block text-sm font-medium text-zinc-200">Judul kegiatan <span className="text-red-400">*</span>
                    <input required maxLength={200} value={form.title} onChange={(event) => update("title", event.target.value)} disabled={disabled} placeholder="Masukkan judul kegiatan" className={`mt-2 ${inputClass}`} />
                  </label>
                  <label className="block text-sm font-medium text-zinc-200">Tanggal kegiatan <span className="text-red-400">*</span>
                    <input required type="date" min="0001-01-01" max="9999-12-31" value={form.date} onChange={(event) => update("date", event.target.value)} disabled={disabled} className={`mt-2 ${inputClass}`} />
                  </label>
                  <label className="block text-sm font-medium text-zinc-200">Isi berita <span className="text-red-400">*</span>
                    <textarea required rows={8} maxLength={20000} value={form.description} onChange={(event) => update("description", event.target.value)} disabled={disabled} placeholder="Tuliskan deskripsi lengkap kegiatan..." className={`mt-2 resize-y ${inputClass}`} />
                    <span className="mt-1 block text-right text-xs text-zinc-500">{form.description.length.toLocaleString("id-ID")} / 20.000</span>
                  </label>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-200" htmlFor="activity-image">Gambar kegiatan <span className="text-red-400">*</span></label>
                  <div className="mt-2 aspect-video overflow-hidden rounded-xl border border-dashed border-white/15 bg-[#101012]">
                    <ActivityImage key={form.image || "empty"} src={form.image} alt="Pratinjau gambar kegiatan" />
                  </div>
                  <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} className="hidden" />
                  <button type="button" disabled={disabled} onClick={() => fileInput.current?.click()} className={`mt-3 w-full ${secondaryClass}`}>
                    {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={17} />}
                    {uploading ? "Mengunggah..." : "Upload gambar"}
                  </button>
                  <p className="mt-2 text-xs text-zinc-500">JPG, PNG, WebP; maksimal 3 MB.</p>
                  <p className="my-4 text-center text-xs text-zinc-500">atau melalui URL</p>
                  <input id="activity-image" required maxLength={2000} value={form.image} onChange={(event) => update("image", event.target.value)} disabled={disabled} placeholder="https://... atau /activity.jpg" className={inputClass} />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-5">
                <button type="button" disabled={disabled} className={secondaryClass} onClick={closeForm}>Batal</button>
                <button type="submit" disabled={disabled} className={primaryClass}>{busy && <LoaderCircle size={16} className="animate-spin" />}{editingId ? "Simpan perubahan" : "Publikasikan"}</button>
              </div>
            </form>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141316]" aria-labelledby="list-title">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
            <h2 id="list-title" className="font-semibold">Daftar kegiatan</h2>
            <label className="relative w-full sm:w-72">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input type="search" aria-label="Cari kegiatan" placeholder="Cari judul atau tanggal" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className={`${inputClass} pl-10`} />
            </label>
          </div>
          {displayed.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <CalendarDays size={35} strokeWidth={1.5} className="mx-auto mb-4 text-zinc-600" />
              <p className="font-medium">{query ? "Tidak ada hasil pencarian" : "Belum ada kegiatan"}</p>
              <p className="mt-2 text-sm text-zinc-400">{query ? "Gunakan kata kunci lain." : "Klik Tambah kegiatan untuk membuat berita pertama."}</p>
            </div>
          ) : (
            <>
            <div className="divide-y divide-white/10 md:hidden">
              {displayed.map((activity) => (
                <article key={activity.id} className="p-4">
                  <div className="flex min-w-0 gap-3">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10"><ActivityImage key={activity.image} src={activity.image} alt={activity.title} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-white">{activity.title}</p>
                      <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-zinc-400">{activity.description}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <time dateTime={activity.date} className="flex items-center gap-1.5 text-xs text-zinc-400"><CalendarDays size={14} />{formatActivityDate(activity.date)}</time>
                    <div className="flex shrink-0 gap-2">
                      <Link href={`/kegiatan/${activity.id}`} aria-label={`Lihat ${activity.title}`} title="Lihat detail" className="rounded-lg border border-white/10 p-2.5 text-zinc-300 hover:bg-white/10"><ExternalLink size={16} /></Link>
                      <button type="button" disabled={disabled || Boolean(form)} onClick={() => openForm(activity)} aria-label={`Edit ${activity.title}`} title="Edit" className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"><Pencil size={16} /></button>
                      <button type="button" disabled={disabled || Boolean(form)} onClick={() => { setError(""); setDeleteTarget(activity); }} aria-label={`Hapus ${activity.title}`} title="Hapus" className="rounded-lg border border-red-500/25 bg-red-500/10 p-2.5 text-red-300 hover:bg-red-500/20 disabled:opacity-40"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.025] text-xs text-zinc-400">
                  <tr><th className="w-12 px-5 py-4 font-medium">No.</th><th className="px-3 py-4 font-medium">Kegiatan</th><th className="px-3 py-4 font-medium">Tanggal</th><th className="px-5 py-4 text-right font-medium">Aksi</th></tr>
                </thead>
                <tbody>
                  {displayed.map((activity, index) => (
                    <tr key={activity.id} className="border-b border-white/10 transition last:border-0 hover:bg-white/[0.025]">
                      <td className="px-5 py-4 text-zinc-500 tabular-nums">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                      <td className="px-3 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10"><ActivityImage key={activity.image} src={activity.image} alt={activity.title} /></div>
                          <div className="min-w-0"><p className="max-w-[350px] truncate font-semibold text-white" title={activity.title}>{activity.title}</p><p className="mt-1 max-w-[350px] truncate text-xs text-zinc-500">{activity.description}</p></div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-zinc-400"><time dateTime={activity.date}>{formatActivityDate(activity.date)}</time></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link href={`/kegiatan/${activity.id}`} aria-label={`Lihat ${activity.title}`} title="Lihat detail" className="rounded-lg border border-white/10 p-2 text-zinc-300 hover:bg-white/10"><ExternalLink size={16} /></Link>
                          <button type="button" disabled={disabled || Boolean(form)} onClick={() => openForm(activity)} aria-label={`Edit ${activity.title}`} title="Edit" className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"><Pencil size={16} /></button>
                          <button type="button" disabled={disabled || Boolean(form)} onClick={() => { setError(""); setDeleteTarget(activity); }} aria-label={`Hapus ${activity.title}`} title="Hapus" className="rounded-lg border border-red-500/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 disabled:opacity-40"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-xs text-zinc-400">
              <span>Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} dari {filtered.length}</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Halaman sebelumnya" className="rounded-lg border border-white/10 p-2 hover:bg-white/5 disabled:opacity-30"><ChevronLeft size={16} /></button>
                <span className="tabular-nums">{currentPage} / {pages}</span>
                <button type="button" onClick={() => setPage(currentPage + 1)} disabled={currentPage === pages} aria-label="Halaman berikutnya" className="rounded-lg border border-white/10 p-2 hover:bg-white/5 disabled:opacity-30"><ChevronRight size={16} /></button>
              </div>
            </div>
          )}
        </section>
      </main>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm" onClick={() => { if (!disabled) { setDeleteTarget(null); setError(""); } }}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141316] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-red-500/10 p-3 text-red-300"><Trash2 size={24} /></div>
              <button type="button" aria-label="Tutup konfirmasi" disabled={disabled} onClick={() => { setDeleteTarget(null); setError(""); }} className="text-zinc-400 hover:text-white disabled:opacity-50"><X size={20} /></button>
            </div>
            <h2 id="delete-title" className="text-xl font-semibold">Hapus kegiatan?</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">“{deleteTarget.title}” akan dihapus dari daftar dan website publik.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={disabled} onClick={() => { setDeleteTarget(null); setError(""); }} className={secondaryClass}>Batal</button>
              <button type="button" disabled={disabled} onClick={remove} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold hover:bg-red-700 disabled:opacity-50">{busy && <LoaderCircle size={16} className="animate-spin" />} Hapus</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#09090b] px-5 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141316] p-8 text-center">
        <p className="mb-3 text-sm font-semibold text-orange-400">MagangHub</p>
        <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">Konten mungkin sudah dihapus atau alamatnya tidak tepat.</p>
        <Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold hover:bg-orange-600"><ArrowLeft size={17} /> Kembali ke beranda</Link>
      </section>
    </main>
  );
}

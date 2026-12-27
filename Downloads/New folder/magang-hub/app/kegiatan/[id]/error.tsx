"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, RotateCcw } from "lucide-react";

export default function ActivityError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#09090b] px-5 text-white">
      <section role="alert" className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141316] p-8 text-center">
        <AlertCircle size={36} className="mx-auto mb-5 text-orange-400" />
        <h1 className="text-2xl font-bold">Kegiatan belum dapat dimuat</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">Koneksi data mungkin sedang bermasalah. Silakan coba kembali.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/#activities" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300 hover:bg-white/5"><ArrowLeft size={16} /> Kembali</Link>
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold hover:bg-orange-600"><RotateCcw size={16} /> Coba lagi</button>
        </div>
      </section>
    </main>
  );
}

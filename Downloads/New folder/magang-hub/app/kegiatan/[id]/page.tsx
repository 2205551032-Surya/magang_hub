import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ArrowLeft } from "lucide-react";
import { getPrisma } from "../../../lib/prisma";
import { formatActivityDate, parseActivityId, serializeActivity } from "../../../lib/activity";
import ActivityImage from "../../components/activity-image";

export const dynamic = "force-dynamic";

export default async function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseActivityId((await params).id);
  if (!id) notFound();
  const row = await getPrisma().activity.findUnique({ where: { id } });
  if (!row) notFound();
  const activity = serializeActivity(row);

  return (
    <main className="min-h-screen bg-[#09090B] px-5 pb-20 text-white sm:px-8">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-white/10 py-7">
        <Link href="/" className="text-xl font-bold tracking-tight">Magang<span className="text-orange-400">Hub.</span></Link>
        <Link href="/#activities" className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-orange-400"><ArrowLeft size={16} /> Kembali</Link>
      </header>
      <article className="mx-auto max-w-4xl pt-10 sm:pt-16">
        <time dateTime={activity.date} className="flex items-center gap-2 text-sm font-medium text-orange-300"><CalendarDays size={17} />{formatActivityDate(activity.date)}</time>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{activity.title}</h1>
        <div className="mt-8 aspect-video overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
          <ActivityImage src={activity.image} alt={activity.title} />
        </div>
        <div className="mx-auto mt-10 max-w-3xl whitespace-pre-wrap break-words text-base leading-8 text-zinc-300 sm:text-lg">{activity.description}</div>
        <footer className="mt-12 border-t border-white/10 pt-7">
          <Link href="/#activities" className="inline-flex items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm font-medium text-orange-300 hover:bg-orange-500/20"><ArrowLeft size={16} /> Semua kegiatan</Link>
        </footer>
      </article>
    </main>
  );
}

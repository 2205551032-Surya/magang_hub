"use client";

import { useState } from "react";
import { Camera } from "lucide-react";

export default function ActivityImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div className={`flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-500 ${className}`} role="img" aria-label="Gambar tidak tersedia"><Camera size={30} strokeWidth={1.4} /></div>;
  // Supabase public URLs and local paths work without modifying Next Image remotePatterns.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />;
}

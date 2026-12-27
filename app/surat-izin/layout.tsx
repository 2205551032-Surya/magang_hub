import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Template Surat Izin",
  description: "Buat surat permohonan izin MagangHub BPS Kabupaten Karangasem dalam format Word dan PDF.",
};

export default function SuratIzinLayout({ children }: { children: ReactNode }) {
  return children;
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MagangHub — BPS Kabupaten Karangasem",
    template: "%s | MagangHub",
  },
  description: "Profil, kegiatan, kalender, dan informasi tim MagangHub BPS Kabupaten Karangasem.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

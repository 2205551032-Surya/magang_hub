# Hasil pengujian MagangHub
Tanggal pengujian: 27 Desember 2026.

## Lingkungan pengujian
- Node.js 24.24.0
- Next.js 16.4.6
- Prisma ORM 7.10.1
- PostgreSQL sementara lokal (bukan database Supabase pengguna)
- Chromium headless untuk pengujian browser desktop dan mobile
- Endpoint simulasi lokal untuk Supabase Storage

## Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Instalasi dependensi npm | Lulus |
| Sinkronisasi lockfile | Lulus |
| Validasi schema Prisma | Lulus |
| Generate Prisma Client | Lulus |
| Tes koneksi PostgreSQL | Lulus |
| Pembuatan tabel kegiatan dengan db push | Lulus |
| RLS dan pembatasan akses SQL | Lulus |
| ESLint | Lulus |
| Pemeriksaan TypeScript | Lulus |
| Build produksi Next.js | Lulus |
| Menjalankan server produksi Next.js | Lulus |
| Unit test validasi input, tanggal, ID | 4/4 lulus |
| Landing page dan login | Lulus |
| Dashboard dialihkan ke login bila belum memiliki sesi | Lulus |
| Login benar dan salah | Lulus |
| Cookie HTTP-only dan logout | Lulus |
| Penolakan mutasi tanpa autentikasi / dari origin berbeda | Lulus |
| API tambah, edit, hapus kegiatan dengan PostgreSQL lokal | Lulus |
| Lima kegiatan terbaru dan pagination | Lulus |
| Detail, termasuk 404 bila berita dihapus | Lulus |
| Upload gambar melalui API ke endpoint Storage simulasi | Lulus |
| Validasi signature gambar dan proteksi upload | Lulus |
| Browser admin tambah, edit, hapus, logout | Lulus |
| Tampilan desktop dan mobile | Lulus |
| Carousel profil dan tab kepemimpinan | Lulus |
| Pemilihan periode kalender | Lulus |
| Unduh surat izin Word dan PDF | Lulus |
| Uncaught browser errors pada skenario pengujian | Tidak ditemukan |

## Batasan pengujian

Project yang dikirim tidak memiliki connection string PostgreSQL Supabase atau secret Storage. Karena itu koneksi dan data diuji menggunakan PostgreSQL sementara, dan client Storage diuji terhadap server simulasi (bukan Supabase yang sebenarnya). Isi DATABASE_URL, DIRECT_URL, dan bila diperlukan SUPABASE_SECRET_KEY di .env sesuai README sebelum penggunaan.

Tidak ada data pengujian yang disimpan ke database milik pengguna atau dimasukkan ke ZIP. Tidak ada deployment Vercel yang dilakukan; build produksi lokal telah lolos. Desain dan aset asli dipertahankan, dengan penyesuaian dashboard mobile, login admin, dan perbaikan hydration/konfigurasi global.

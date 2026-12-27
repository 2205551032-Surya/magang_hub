# MagangHub — BPS Kabupaten Karangasem

Project Next.js App Router untuk profil MagangHub, profil anggota, kepemimpinan, kegiatan, kalender, dokumentasi, dan template surat izin. Versi ini menggunakan Prisma 7 dan PostgreSQL (Supabase) dengan satu akun admin. Tidak ada tabel pengguna ataupun registrasi.

## Sebelum menjalankan

- Gunakan Node.js 22 LTS atau 24 LTS (minimal 20.19).
- Ekstrak folder project dan buka folder tersebut di VS Code; jangan menjalankan npm dari folder induk yang tidak berisi package.json.
- Folder `node_modules`, `.next`, dan `generated/prisma` tidak disertakan karena dibuat ulang oleh perintah instalasi/build.

## 1. Instal dependensi

Di terminal PowerShell dalam folder project:
```powershell
npm install
```

Atau gunakan `npm ci` untuk instalasi sesuai versi lockfile yang sudah diuji.

## 2. Hubungkan Supabase

File `.env` dari project awal berisi URL MySQL localhost, bukan connection string database Supabase. Di paket ini dua URL tersebut sengaja dikosongkan agar tidak memakai database yang salah. URL project Supabase publik dan publishable key yang awal dipertahankan, bersama hash admin dan session secret pengembangan yang dibuat khusus paket ini.

1. Buka dashboard Supabase dan pilih project yang benar.
2. Klik **Connect**, lalu salin URI PostgreSQL **Transaction pooler** (port 6543) ke `DATABASE_URL`. Sertakan `pgbouncer=true` bila belum ada.
3. Salin URI **Session pooler** (port 5432) ke `DIRECT_URL` untuk schema Prisma; direct connection juga dapat dipakai jika jaringan mendukung IPv6 atau direct IPv4.
4. Ganti bagian password di kedua URI dengan password database Supabase. Jika ada karakter khusus, lakukan URL encoding pada bagian password. Jangan memakai password admin website atau publishable key sebagai password database.

Contoh format (jangan pakai literal placeholder):
```dotenv
DATABASE_URL="postgresql://postgres.PROJECT_REF:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://postgres.PROJECT_REF:PASSWORD@POOLER_HOST:5432/postgres?sslmode=require"
```

Periksa koneksi tanpa mengubah tabel:
```powershell
npm run db:check
npm run db:validate
```

Jika keduanya benar, perlakukan database produksi dengan hati-hati. Simpan backup sebelum mengubah schema:
```powershell
npm run db:push
npm run db:secure
```

`db:push` membuat/menyesuaikan tabel `kegiatan` berdasarkan `prisma/schema.prisma`. Apabila Prisma memperingatkan tabel lama (misalnya pengguna) akan dihapus, baca peringatannya dan jangan setujui jika data lama dibutuhkan. Jangan memakai `--force-reset` atau `--accept-data-loss` secara otomatis. Pada project dengan riwayat migrasi resmi, buat dan review migrasi yang sesuai sebagai pengganti db push langsung.

`db:secure` mengaktifkan RLS dan mencabut akses langsung role Supabase anon/authenticated ke tabel kegiatan. Ini sesuai desain MagangHub yang memakai API server Next.js untuk baca/tulis. Tinjau terlebih dulu jika tabel yang sama digunakan aplikasi lain melalui PostgREST/Supabase Data API. Prisma harus menggunakan role PostgreSQL yang memiliki izin pada tabel. Tidak ada public write policy.

## 3. Akun admin

Admin default pengembangan:
- Username: `admin.maganghub`
- Password: password yang sebelumnya kamu tentukan (sudah dibuat hash dalam file `.env`).

Tidak perlu membuat tabel User maupun akun Supabase Auth. Cookie sesi HTTP-only ditandatangani server, rute dashboard dan API mutasi memeriksa sesi, dan logout membersihkan cookie. Pilihan ingat saya berlaku tujuh hari, sesi biasa memiliki masa berlaku maksimum delapan jam.

Sebelum deploy publik, ganti password default dan secret sesi. Password awal sudah dibagikan di percakapan, jadi bukan password produksi yang aman.
```powershell
node scripts/hash-admin-password.mjs "GantiDenganPasswordBaruYangKuat"
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Masukkan output pertama ke `ADMIN_PASSWORD_HASH` dan kedua ke `SESSION_SECRET` dalam .env. Jangan memasukkan plaintext password atau secret admin ke file client. Jika ingin membuat ulang .env, salin .env.example terlebih dahulu.

Login dilengkapi penundaan percobaan salah per instance. Untuk deploy serverless, tambahkan rate limit platform untuk `/api/auth/login` karena pembatasan dalam memori tidak dibagikan ke banyak instance.

## 4. Upload gambar Supabase Storage (opsional)

Dashboard dapat menerima URL gambar HTTPS atau path file publik, misalnya `/logo.png`, tanpa secret Storage. Untuk upload langsung:

1. Supabase > Storage > New bucket: buat bucket bernama `kegiatan`.
2. Aktifkan Public bucket karena gambar berita harus dapat dibaca pengunjung. Jangan membuka akses menulis untuk role publik.
3. Jika tersedia, batasi file maksimal 3 MiB serta MIME `image/jpeg`, `image/png`, `image/webp`.
4. Supabase > Settings > API Keys: ambil **secret key backend** (sb_secret_...). Masukkan ke `SUPABASE_SECRET_KEY` di .env. Jika project masih memakai service role key, nama env alternatif `SUPABASE_SERVICE_ROLE_KEY` didukung. Jangan memakai prefix NEXT_PUBLIC_ untuk keduanya.
5. Pastikan `NEXT_PUBLIC_SUPABASE_URL` berisi URL project yang benar dan `SUPABASE_ACTIVITY_BUCKET="kegiatan"`.

Upload melewati route server yang memeriksa sesi admin, ukuran, tipe, dan signature dasar file. Gambar yang telah diunggah tidak otomatis dihapus ketika berita dihapus, agar file yang digunakan ulang tidak hilang. Hapus gambar tak terpakai secara manual melalui dashboard Storage jika perlu.

## 5. Jalankan aplikasi

```powershell
npm run dev
```

Perintah ini otomatis menghasilkan Prisma Client. Buka:

| Halaman | Alamat |
| --- | --- |
| Beranda | http://localhost:3000/ |
| Login | http://localhost:3000/login |
| Dashboard admin | http://localhost:3000/dashboard |
| Detail berita | http://localhost:3000/kegiatan/ID |
| API kegiatan terbaru | http://localhost:3000/api/activities |

Di beranda, lima kegiatan terbaru ditampilkan menurut tanggal menurun lalu ID menurun. Tombol Lihat lebih banyak menambah halaman berisi lima kegiatan berikutnya. Dashboard berisi data langsung dari database, form tambah/edit, konfirmasi hapus, pencarian, dan pagination.

Data pengujian tidak diikutsertakan dalam project. Tabel yang baru akan kosong sampai admin menambahkan kegiatan.

## 6. Verifikasi dan deploy Vercel

```powershell
npm run lint
npm test
npm run typecheck
npm run build
npm run start
```

Build telah memasukkan Prisma generate; tidak perlu menjalankan migrasi pada setiap build. Migrasi/penyesuaian schema harus dilakukan terpisah dengan sadar.

Tambahkan variabel .env yang sesuai pada Vercel > Settings > Environment Variables: DATABASE_URL, DIRECT_URL (untuk CLI jika dibutuhkan), ADMIN_USERNAME, ADMIN_PASSWORD_HASH, SESSION_SECRET, NEXT_PUBLIC_SUPABASE_URL, dan optional secret/bucket Storage. Framework Preset Next.js dan Root Directory folder project.

Jangan push .env ke GitHub; file sudah di-ignore. Jika sudah pernah masuk riwayat Git, hapus dari tracking/histori dengan hati-hati dan rotasi secret tersebut. Paket ini tidak menyertakan .git lama.

## File penting

- `app/page.tsx`: landing page asli dengan kegiatan dinamis.
- `app/login/page.tsx`: login dengan desain asli.
- `app/dashboard/`: pengelolaan kegiatan.
- `app/kegiatan/[id]/`: detail berita.
- `app/api/activities/`: list, create, edit, delete, upload.
- `app/api/auth/`: login/logout.
- `lib/`: koneksi Prisma, validasi kegiatan, autentikasi.
- `prisma/schema.prisma`: model Activity pada tabel kegiatan.
- `prisma/secure.sql`: pembatasan akses Data API.
- `tests/activity.test.mjs`: unit test validasi.
- `scripts/check-db.mjs`: tes koneksi hanya-baca.

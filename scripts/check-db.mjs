import 'dotenv/config';
import pg from 'pg';

const urls = [
  { name: 'DATABASE_URL (runtime)', value: process.env.DATABASE_URL?.trim() },
  { name: 'DIRECT_URL (schema)', value: process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim() },
];

let ok = true;
for (const { name, value } of urls) {
  if (!value || !/^postgres(?:ql)?:\/\//i.test(value)) {
    console.error(`${name}: belum diisi dengan URL PostgreSQL Supabase yang benar.`);
    ok = false;
    continue;
  }

  const client = new pg.Client({ connectionString: value, connectionTimeoutMillis: 8000 });
  try {
    await client.connect();
    const { rows } = await client.query("SELECT current_database() AS database, to_regclass('public.kegiatan') IS NOT NULL AS has_activity");
    console.log(`${name}: terhubung (database ${rows[0].database}; tabel kegiatan ${rows[0].has_activity ? 'tersedia' : 'belum dibuat'}).`);
  } catch (error) {
    // Avoid printing full connection parameters or credentials.
    console.error(`${name}: gagal terhubung (kode ${error.code || 'unknown'}). Periksa password, host, port, dan pengaturan jaringan.`);
    ok = false;
  } finally {
    await client.end().catch(() => {});
  }
}

process.exitCode = ok ? 0 : 1;

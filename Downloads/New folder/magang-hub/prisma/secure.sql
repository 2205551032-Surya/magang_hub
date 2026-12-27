-- The Next.js backend uses a privileged database connection.
-- Public Supabase Data API roles should not write, or read, this table directly.
-- Visitors read through Next.js /api/activities.
ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL PRIVILEGES ON TABLE public.kegiatan FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL PRIVILEGES ON TABLE public.kegiatan FROM authenticated;
  END IF;
END
$$;

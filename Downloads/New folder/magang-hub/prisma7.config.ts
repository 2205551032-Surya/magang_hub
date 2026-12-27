import "dotenv/config";
import { defineConfig } from "prisma/config";

// A direct connection or Supabase Session Pooler is used by CLI schema operations.
// It is optional for client generation/build; runtime queries use DATABASE_URL.
const url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  ...(url ? { datasource: { url } } : {}),
});

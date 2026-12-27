import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  maganghubPrisma?: PrismaClient;
};

export function getPrisma() {
  if (globalForPrisma.maganghubPrisma) return globalForPrisma.maganghubPrisma;
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error("DATABASE_URL belum tersedia");
  if (!/^postgres(?:ql)?:\/\//i.test(connectionString)) {
    throw new Error("DATABASE_URL harus berupa connection string PostgreSQL Supabase");
  }
  const adapter = new PrismaPg({ connectionString, max: 1, connectionTimeoutMillis: 8000 });
  const prisma = new PrismaClient({ adapter });
  globalForPrisma.maganghubPrisma = prisma;
  return prisma;
}

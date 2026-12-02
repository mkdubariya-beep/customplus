// PURPOSE: Share a PostgreSQL-backed Prisma client across server requests.
// INPUTS/OUTPUTS: DATABASE_URL produces a lazily initialized PrismaClient.
// DEPENDS ON: The generated Prisma 7 client and @prisma/adapter-pg.
// USED BY: Better Auth, Server Components and admin mutations.
// NOTES: A process-local singleton also survives development hot reloads.
import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const runtime = globalThis as typeof globalThis & { customplusDb?: PrismaClient };

export function db() {
  if (runtime.customplusDb) return runtime.customplusDb;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  runtime.customplusDb = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  return runtime.customplusDb;
}

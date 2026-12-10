import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL ?? "file:./database/local.db";
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

export const libsqlClient = createClient({
  url: databaseUrl,
  authToken,
});

// Ensure SQLite enforces foreign key constraints on local file databases
if (databaseUrl.startsWith("file:")) {
  void libsqlClient.execute("PRAGMA foreign_keys = ON;").catch(() => {
    // Ignore during build-time static analysis
  });
}

export const db = drizzle(libsqlClient, { schema });
export type Database = typeof db;

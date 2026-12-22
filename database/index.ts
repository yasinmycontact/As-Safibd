import { createClient } from "@libsql/client/web";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const databaseUrl =
  process.env.DATABASE_URL || "https://placeholder.turso.invalid";
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

export const libsqlClient = createClient({
  url: databaseUrl,
  authToken,
});

export const db = drizzle(libsqlClient, { schema });
export type Database = typeof db;

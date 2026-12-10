import { defineConfig } from "drizzle-kit";

const isTurso = Boolean(process.env.TURSO_AUTH_TOKEN);

export default defineConfig({
  schema: "./database/schema/index.ts",
  out: "./database/migrations",
  dialect: isTurso ? "turso" : "sqlite",
  dbCredentials: isTurso
    ? {
        url: process.env.DATABASE_URL!,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }
    : {
        url: process.env.DATABASE_URL ?? "file:./database/local.db",
      },
});

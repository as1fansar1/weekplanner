import "dotenv/config";
import { config as loadEnv } from "dotenv";
import type { Config } from "drizzle-kit";

// Load .env.local explicitly (Next.js convention; not picked up by dotenv default)
loadEnv({ path: ".env.local" });

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;

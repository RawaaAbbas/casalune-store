import "server-only";
import { Pool } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.on("error", (error) =>
    console.error("Postgres pool error:", error.message),
  );
  return pool;
}

export const pool = globalForDb.pool ?? createPool();

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

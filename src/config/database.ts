import { Pool } from "pg";
import { env } from "./env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,

  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,

  ssl: {
    rejectUnauthorized: true,
  },
});

pool.on("error", (error: Error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export const connectDatabase = async (): Promise<void> => {
  const result = await pool.query("SELECT NOW() AS current_time");

  console.log("✅ Neon PostgreSQL connected successfully");
  console.log("Database time:", result.rows[0].current_time);
};

export const closeDatabase = async (): Promise<void> => {
  await pool.end();

  console.log("PostgreSQL connection pool closed");
};

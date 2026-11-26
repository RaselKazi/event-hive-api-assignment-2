import { Pool } from "pg";
import { env } from "./env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,

  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

// Handle unexpected errors from idle clients
pool.on("error", (error: Error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

// Verify database connection
export const connectDatabase = async (): Promise<void> => {
  await pool.query("SELECT 1");

  console.log("✅ PostgreSQL connected successfully");
};

// Close all database connections
export const closeDatabase = async (): Promise<void> => {
  await pool.end();

  console.log("PostgreSQL connection pool closed");
};

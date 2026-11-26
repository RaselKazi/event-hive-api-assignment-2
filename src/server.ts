import app from "./app";
import { env } from "./config/env";
import { connectDatabase, closeDatabase } from "./config/database";

const startServer = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL before starting the server
    await connectDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(`🚀 EventHive API running on port ${env.PORT}`);
    });

    // Graceful shutdown
    const shutdown = (signal: string): void => {
      console.log(`\n${signal} received. Shutting down...`);

      server.close(() => {
        void closeDatabase()
          .then(() => {
            process.exitCode = 0;
          })
          .catch((error: unknown) => {
            console.error("Database shutdown failed:", error);
            process.exitCode = 1;
          });
      });
    };

    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error: unknown) {
    console.error("❌ Application startup failed:", error);

    await closeDatabase().catch((shutdownError: unknown) => {
      console.error("Database cleanup failed:", shutdownError);
    });

    process.exitCode = 1;
  }
};

void startServer();

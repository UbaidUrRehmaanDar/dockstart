import process from "node:process";
import app from "./app.js";
import { sequelize } from "./models/index.js";

const PORT = Number(process.env.PORT) || 8080;

async function start() {
  try {
    // Fail fast if the database is unreachable, then create missing tables.
    await sequelize.authenticate();
    await sequelize.sync({ force: false });

    const server = app.listen(PORT, () => {
      console.log(`Dockstart API listening on port ${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`Received ${signal}, shutting down gracefully`);
      server.close(() => {
        sequelize
          .close()
          .catch((err) => console.error("Error closing database", err))
          .finally(() => process.exit(0));
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (err) {
    console.error("Failed to start the server:", err.message);
    process.exit(1);
  }
}

start();

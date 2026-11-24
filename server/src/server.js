import http from "node:http";
import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { initSocket } from "./config/socket.js";
import "dotenv/config";
import { logger } from "./utils/logger.js";

const app = createApp();
const httpServer = http.createServer(app);

// Initialize Socket.io with auth & rooms
initSocket(httpServer);

async function bootstrap() {
  await connectDatabase();

  httpServer.listen(process.env.PORT, () => {
    logger.info(`PROLMS API listening on port ${process.env.PORT}`);
  });
}

function shutdown(signal) {
  logger.info(`${signal} received. Closing PROLMS API.`);
  httpServer.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

bootstrap().catch(async (error) => {
  logger.error("Failed to start PROLMS API", {
    name: error.name,
    message: error.message,
    stack: error.stack
  });
  await disconnectDatabase();
  process.exit(1);
});

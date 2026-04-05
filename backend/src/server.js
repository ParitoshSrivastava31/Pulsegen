import http from "http";
import { createApp } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { ensureStorage } from "./services/storageService.js";
import { resumeIncompleteProcessing } from "./services/processingService.js";
import { createSocketServer } from "./socket/index.js";

const startServer = async () => {
  await connectDb();
  ensureStorage();

  const app = createApp();
  const server = http.createServer(app);
  createSocketServer(server);
  await resumeIncompleteProcessing();

  server.listen(env.port, () => {
    console.log(`Backend listening on port ${env.port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});

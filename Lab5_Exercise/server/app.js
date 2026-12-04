import express from "express";
import { reelsRouter } from "./routes/reels.js";
import { messagesRouter } from "./routes/messages.js";

export function createApp() {
  const app = express();
  app.use(express.json({ limit: "10kb" }));
  app.use("/api/v2/reels", reelsRouter);
  app.use("/api/v2/rooms/:roomId/messages", messagesRouter);
  app.use((req, res) => res.status(404).json({ error: "Not found" }));
  // eslint-disable-next-line no-unused-vars -- Express needs 4 args to detect an error handler
  app.use((err, req, res, next) => {
    if (err.name === "CastError" || err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}

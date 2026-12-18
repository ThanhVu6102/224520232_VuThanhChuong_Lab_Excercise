import express, { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import mediaRouter from "./routes/media.ts";
import { postsRouter } from "./routes/posts.ts";

export function createApp() {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  app.use("/api/v2/media", mediaRouter);
  app.use("/api/v2/posts", postsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: err.issues[0]?.message ?? "Validation error" });
      return;
    }
    if (
      err instanceof Error &&
      (err.name === "CastError" || err.name === "ValidationError" || err.name === "MulterError")
    ) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

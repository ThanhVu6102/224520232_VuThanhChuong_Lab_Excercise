import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { verifyFirebaseToken, type AuthenticatedRequest } from "../middleware/auth.ts";
import { Post } from "../models/Post.ts";

const CreatePostSchema = z.object({
  username: z.string().min(1),
  caption: z.string().min(1).max(1000),
  mediaUrl: z.string().url(),
});

export const postsRouter = Router();

postsRouter.get("/", async (_req: Request, res: Response) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(20).lean();
  res.json(posts);
});

postsRouter.post("/", verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
  const payload = CreatePostSchema.parse(req.body);
  const created = await Post.create({
    authorUid: req.user?.uid ?? "anonymous",
    username: payload.username,
    caption: payload.caption,
    mediaUrl: payload.mediaUrl,
  });
  res.status(201).json(created);
});

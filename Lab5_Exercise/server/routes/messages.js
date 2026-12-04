import { Router } from "express";
import { Message, ROOM_IDS } from "../models/Message.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

export const messagesRouter = Router({ mergeParams: true });

messagesRouter.use((req, res, next) => {
  if (!ROOM_IDS.includes(req.params.roomId)) {
    return res.status(404).json({ error: "Unknown room" });
  }
  next();
});

messagesRouter.get("/", async (req, res) => {
  const latest = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json(latest.reverse());
});

// Sender identity comes from the verified token, never from the request body.
messagesRouter.post("/", verifyFirebaseToken, async (req, res) => {
  const doc = await Message.create({
    roomId: req.params.roomId,
    text: req.body?.text,
    senderUid: req.user.uid,
    senderName: req.user.name || req.user.email || "Anonymous",
  });
  res.status(201).json(doc);
});

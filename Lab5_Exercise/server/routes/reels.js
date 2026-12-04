import { Router } from "express";
import { EvidenceReel } from "../models/EvidenceReel.js";

export const reelsRouter = Router();

// Express 5 forwards rejected promises to the error handler: no callbacks, no try/catch.
reelsRouter.get("/", async (req, res) => {
  res.json(await EvidenceReel.find().sort({ createdAt: -1 }).limit(100));
});

reelsRouter.patch("/:id/endorse", async (req, res) => {
  // Atomic $inc in one DB operation: no read-modify-write, no lost updates.
  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  );
  if (!updated) return res.status(404).json({ error: "Reel not found" });
  res.status(200).json(updated);
});

import mongoose from "mongoose";
import { EvidenceReel } from "./models/EvidenceReel.js";
import { seedEvidence } from "../src/data/evidence.js";

if (!process.env.MONGODB_URI) throw new Error("Missing MONGODB_URI");
await mongoose.connect(process.env.MONGODB_URI);
await EvidenceReel.deleteMany({});
// eslint-disable-next-line no-unused-vars -- drop the client-only seed id
await EvidenceReel.insertMany(seedEvidence.map(({ _id, ...reel }) => reel));
console.log(`Seeded ${seedEvidence.length} reels`);
await mongoose.disconnect();

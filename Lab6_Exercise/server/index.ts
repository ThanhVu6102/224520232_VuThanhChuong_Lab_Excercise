import mongoose from "mongoose";
import { cert, initializeApp } from "firebase-admin/app";
import { createApp } from "./app.ts";

const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lab6_evidence";

if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

await mongoose.connect(MONGODB_URI);
const app = createApp();
app.listen(PORT, () => {
  console.log(`Lab 6 Express 5 API listening on http://localhost:${PORT}`);
});

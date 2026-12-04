import mongoose from "mongoose";
import Pusher from "pusher";
import { initializeApp } from "firebase-admin/app";
import { createApp } from "./app.js";
import { startMessageStream } from "./changeStream.js";

const env = process.env;
for (const key of [
  "MONGODB_URI",
  "PUSHER_APP_ID",
  "PUSHER_KEY",
  "PUSHER_SECRET",
  "PUSHER_CLUSTER",
  "FIREBASE_PROJECT_ID",
]) {
  if (!env[key]) throw new Error(`Missing ${key} in server/.env`);
}

// ID-token verification only needs the project id (public certs, no secret).
initializeApp({ projectId: env.FIREBASE_PROJECT_ID });

await mongoose.connect(env.MONGODB_URI); // Mongoose 8: no legacy connection flags

const pusher = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true,
});
const stopStream = startMessageStream(pusher);

const port = Number(env.PORT) || 5000;
const server = createApp().listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);

process.on("SIGINT", async () => {
  server.close();
  await stopStream();
  await mongoose.disconnect();
  process.exit(0);
});

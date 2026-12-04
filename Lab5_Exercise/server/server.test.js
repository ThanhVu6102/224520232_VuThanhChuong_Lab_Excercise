import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("firebase-admin/auth", () => ({
  getAuth: () => ({
    verifyIdToken: async (token) => {
      if (token === "good-token") return { uid: "uid-1", name: "Chuong" };
      throw new Error("invalid token");
    },
  }),
}));

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { createApp } from "./app.js";
import { EvidenceReel } from "./models/EvidenceReel.js";
import { startMessageStream } from "./changeStream.js";

let replSet;
let app;
beforeAll(async () => {
  // Change Streams need a replica set, so use a 1-node in-memory replica set.
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
  app = createApp();
}, 120_000);
afterAll(async () => {
  await mongoose.disconnect();
  await replSet?.stop();
});

const newReel = () =>
  EvidenceReel.create({
    title: "Himass POV",
    tag: "Himass",
    stage: "Grand Final",
    videoUrl: "https://example.com/a.mp4",
    verticalRecoilDeg: 14.2,
  });

describe("Ex 1.2 atomic $inc endorse", () => {
  it("counts 50 concurrent endorsements exactly", async () => {
    const reel = await newReel();
    const results = await Promise.all(
      Array.from({ length: 50 }, () =>
        request(app).patch(`/api/v2/reels/${reel._id}/endorse`),
      ),
    );
    expect(results.every((r) => r.status === 200)).toBe(true);
    expect((await EvidenceReel.findById(reel._id)).endorsements).toBe(50);
  });

  it("returns 404 for a missing reel and 400 for a malformed id", async () => {
    const missing = new mongoose.Types.ObjectId();
    expect(
      (await request(app).patch(`/api/v2/reels/${missing}/endorse`)).status,
    ).toBe(404);
    expect(
      (await request(app).patch("/api/v2/reels/not-an-id/endorse")).status,
    ).toBe(400);
  });

  it("lists reels", async () => {
    const res = await request(app).get("/api/v2/reels");
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

describe("Ex 2.2 token guard + change stream", () => {
  const url = "/api/v2/rooms/appeal-hub/messages";

  it("rejects missing and invalid tokens with 401", async () => {
    expect((await request(app).post(url).send({ text: "hi" })).status).toBe(
      401,
    );
    const bad = await request(app)
      .post(url)
      .set("Authorization", "Bearer forged")
      .send({ text: "hi" });
    expect(bad.status).toBe(401);
  });

  it("takes the sender from the token, not the body", async () => {
    const res = await request(app)
      .post(url)
      .set("Authorization", "Bearer good-token")
      .send({ text: "  hello  ", senderUid: "spoofed" });
    expect(res.status).toBe(201);
    expect(res.body.senderUid).toBe("uid-1");
    expect(res.body.text).toBe("hello");
  });

  it("rejects unknown rooms and empty text", async () => {
    expect((await request(app).get("/api/v2/rooms/nope/messages")).status).toBe(
      404,
    );
    const empty = await request(app)
      .post(url)
      .set("Authorization", "Bearer good-token")
      .send({ text: "" });
    expect(empty.status).toBe(400);
  });

  it("broadcasts inserts to the room channel with a string _id", async () => {
    const pusher = { trigger: vi.fn().mockResolvedValue({}) };
    const stop = startMessageStream(pusher);
    await new Promise((r) => setTimeout(r, 1000)); // let the cursor open
    const res = await request(app)
      .post("/api/v2/rooms/hen-ho/messages")
      .set("Authorization", "Bearer good-token")
      .send({ text: "live" });
    await vi.waitFor(() => expect(pusher.trigger).toHaveBeenCalled(), {
      timeout: 5000,
    });
    const [channel, event, payload] = pusher.trigger.mock.calls[0];
    expect(channel).toBe("room-hen-ho");
    expect(event).toBe("chat-message");
    expect(payload._id).toBe(res.body._id);
    expect(payload.text).toBe("live");
    await stop();
  });
});

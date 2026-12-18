import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";

const verifyIdTokenMock = vi.fn();

vi.mock("firebase-admin/auth", () => ({
  getAuth: () => ({
    verifyIdToken: verifyIdTokenMock,
  }),
}));

const { createApp } = await import("./app.ts");
const { Post } = await import("./models/Post.ts");
const { hasValidImageMagicBytes } = await import("./routes/media.ts");

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Post.deleteMany({});
  verifyIdTokenMock.mockReset();
});

describe("Lab 6 Backend (Exercises 1.1–1.2 & Sprint 2)", () => {
  it("rejects unauthenticated /api/v2/media/sign with 401", async () => {
    const res = await request(app)
      .post("/api/v2/media/sign")
      .send({ mimeType: "image/png", size: 1024 });
    expect(res.status).toBe(401);
  });

  it("rejects oversized or invalid MIME payloads with 400", async () => {
    verifyIdTokenMock.mockResolvedValue({ uid: "uid-1" });
    const res = await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send({ mimeType: "application/x-msdownload", size: 1024 });
    expect(res.status).toBe(400);

    const bigRes = await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send({ mimeType: "image/png", size: 6 * 1024 * 1024 });
    expect(bigRes.status).toBe(400);
  });

  it("returns short-lived presigned URL for valid authenticated request", async () => {
    verifyIdTokenMock.mockResolvedValue({ uid: "uid-1" });
    const res = await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send({ mimeType: "image/webp", size: 2048 });
    expect(res.status).toBe(200);
    expect(res.body.expiresIn).toBe(120);
    expect(typeof res.body.uploadUrl).toBe("string");
    expect(String(res.body.publicUrl)).toContain("evidence/uid-1/");
  });

  it("validates image magic bytes and rejects disguised executables", () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const mzHeader = Buffer.from("MZ-fake-executable-bytes");
    expect(hasValidImageMagicBytes(pngHeader)).toBe(true);
    expect(hasValidImageMagicBytes(mzHeader)).toBe(false);
  });

  it("creates and lists posts sorted by createdAt descending", async () => {
    verifyIdTokenMock.mockResolvedValue({ uid: "uid-1" });
    const createRes = await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        username: "S3T_Tester",
        caption: "Round 2 evidence",
        mediaUrl: "https://cdn.example.com/evidence/uid-1/test.webp",
      });
    expect(createRes.status).toBe(201);

    const listRes = await request(app).get("/api/v2/posts");
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].username).toBe("S3T_Tester");
  });
});

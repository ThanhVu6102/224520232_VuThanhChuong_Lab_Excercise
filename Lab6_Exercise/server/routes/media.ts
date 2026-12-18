import { Router, type Response } from "express";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import multer from "multer";
import { z } from "zod";
import { verifyFirebaseToken, type AuthenticatedRequest } from "../middleware/auth.ts";

const MAX_BYTES = 5 * 1024 * 1024;

export const SignRequestSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().positive().max(MAX_BYTES, "File size must be <= 5MB"),
});

export function hasValidImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }
  // WebP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString("ascii");
  const webp = buffer.subarray(8, 12).toString("ascii");
  return riff === "RIFF" && webp === "WEBP";
}

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || undefined,
  credentials:
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        }
      : { accessKeyId: "dev-key", secretAccessKey: "dev-secret" },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES },
});

const router = Router();

router.post("/sign", verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
  const { mimeType } = SignRequestSchema.parse(req.body);
  const ext = mimeType.split("/")[1];
  const uid = req.user?.uid ?? "anonymous";
  const key = `evidence/${uid}/${Date.now()}.${ext}`;
  const bucket = process.env.R2_BUCKET || "lab6-evidence";
  const cdnBase = process.env.CDN_BASE_URL || "https://cdn.example.com";

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: mimeType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 120 });
  const publicUrl = `${cdnBase}/${key}`;
  res.json({ uploadUrl, publicUrl, expiresIn: 120 });
});

router.post(
  "/avatar",
  verifyFirebaseToken,
  upload.single("avatar"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "Missing avatar file" });
      return;
    }
    if (!hasValidImageMagicBytes(req.file.buffer)) {
      res.status(400).json({ error: "Invalid image magic bytes" });
      return;
    }
    res.status(200).json({ accepted: true, bytes: req.file.size });
  },
);

export default router;

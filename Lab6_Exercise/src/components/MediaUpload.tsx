import React, { useId, useState } from "react";
import { getIdToken } from "../lib/firebase";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface MediaUploadProps {
  onUploaded: (publicUrl: string) => void;
  disabled?: boolean;
}

export const MediaUpload: React.FC<MediaUploadProps> = ({ onUploaded, disabled = false }) => {
  const fileInputId = useId();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Only JPEG, PNG, or WebP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File exceeds 5MB limit.");
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(15);

    try {
      const idToken = await getIdToken();
      const signRes = await fetch("/api/v2/media/sign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ mimeType: file.type, size: file.size }),
      });

      if (!signRes.ok) {
        throw new Error(`Signing failed with HTTP ${signRes.status}`);
      }

      const { uploadUrl, publicUrl } = (await signRes.json()) as {
        uploadUrl: string;
        publicUrl: string;
      };

      setProgress(55);
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(`Direct upload failed with HTTP ${putRes.status}`);
      }

      setProgress(100);
      onUploaded(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <label htmlFor={fileInputId}>Upload Verified Evidence (JPEG/PNG/WebP, max 5MB)</label>
      <input
        id={fileInputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleUpload}
        disabled={disabled || uploading}
      />
      {uploading && (
        <progress aria-label="Upload progress" value={progress} max={100}>
          {progress}%
        </progress>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </div>
  );
};

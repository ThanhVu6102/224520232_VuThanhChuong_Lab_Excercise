import React, { useId, useState } from "react";
import { getIdToken } from "../lib/firebase";
import { PostSchema, type Post } from "../types/post";
import { MediaUpload } from "./MediaUpload";

interface EvidenceUploadFormProps {
  username: string;
  onPostCreated: (post: Post) => void;
}

export const EvidenceUploadForm: React.FC<EvidenceUploadFormProps> = ({ username, onPostCreated }) => {
  const captionId = useId();
  const [mediaUrl, setMediaUrl] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const caption = String(formData.get("caption") ?? "").trim();

    if (!caption) {
      setError("Evidence caption is required.");
      return;
    }
    if (!mediaUrl) {
      setError("Please upload an evidence image first.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const idToken = await getIdToken();
      const res = await fetch("/api/v2/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ username, caption, mediaUrl }),
      });

      if (!res.ok) {
        throw new Error(`Post creation failed with HTTP ${res.status}`);
      }

      const parsed = PostSchema.safeParse(await res.json());
      if (!parsed.success) {
        throw new Error("Server returned an invalid post payload.");
      }

      onPostCreated(parsed.data);
      form.reset();
      setMediaUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish evidence");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="evidence-form" aria-label="Submit match evidence">
      <div className="field">
        <label htmlFor={captionId}>Incident Summary / Caption</label>
        <input
          id={captionId}
          name="caption"
          type="text"
          placeholder="Describe match timestamp and verification note..."
          required
        />
      </div>

      <MediaUpload onUploaded={setMediaUrl} disabled={submitting} />

      {mediaUrl && <p className="upload-ready">Signed media ready: {mediaUrl}</p>}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? "Publishing..." : "Publish Evidence"}
      </button>
    </form>
  );
};

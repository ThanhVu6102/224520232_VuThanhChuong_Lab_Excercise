import React, { useState } from "react";
import type { PostProps } from "../types/post";

export const EvidencePostCard: React.FC<PostProps> = ({ post }) => {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(post.verified);
  const [shared, setShared] = useState(false);

  return (
    <article className="evidence-card" key={post._id}>
      <header className="evidence-card__header">
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
      </header>

      <img src={post.mediaUrl} alt={post.caption} loading="lazy" className="media-preview" />
      <p className="evidence-card__caption">{post.caption}</p>

      <footer className="evidence-card__actions">
        <button
          type="button"
          className="action-btn"
          aria-pressed={liked}
          aria-label={`Like post by ${post.username}`}
          onClick={() => setLiked((prev) => !prev)}
        >
          {liked ? `Liked (${post.likes + 1})` : `Like (${post.likes})`}
        </button>

        <button
          type="button"
          className="action-btn"
          aria-pressed={verified}
          aria-label={`Verify evidence from ${post.username}`}
          onClick={() => setVerified((prev) => !prev)}
        >
          {verified ? "Evidence Verified" : "Verify Evidence"}
        </button>

        <button
          type="button"
          className="action-btn"
          aria-pressed={shared}
          aria-label={`Share post by ${post.username}`}
          onClick={() => setShared(true)}
        >
          {shared ? "Link Copied" : "Share"}
        </button>
      </footer>
    </article>
  );
};

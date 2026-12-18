import React from "react";
import type { Post } from "../types/post";
import { EvidencePostCard } from "./EvidencePostCard";

interface PostStreamProps {
  posts: Post[];
}

export const PostStream: React.FC<PostStreamProps> = ({ posts }) => {
  if (posts.length === 0) {
    return (
      <section aria-label="Evidence post stream" className="post-stream-empty">
        <p>No incident evidence posts yet.</p>
      </section>
    );
  }

  return (
    <section aria-label="Evidence post stream" className="post-stream">
      {posts.map((post) => (
        <EvidencePostCard key={post._id} post={post} />
      ))}
    </section>
  );
};

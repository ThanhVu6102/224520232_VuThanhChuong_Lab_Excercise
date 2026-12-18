import { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { PostSchema, type Post } from "../types/post";

export function mergeDeltaPost(prev: Post[], doc: Post): Post[] {
  return prev.some((p) => p._id === doc._id) ? prev : [doc, ...prev];
}

export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER ?? "ap1";
    if (!pusherKey) return;

    const pusher = new Pusher(pusherKey, { cluster: pusherCluster });
    const channel = pusher.subscribe("posts");

    channel.bind("inserted", (rawDoc: unknown) => {
      const parsed = PostSchema.safeParse(rawDoc);
      if (!parsed.success) return;
      const doc = parsed.data;
      setPosts((prev) => mergeDeltaPost(prev, doc));
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe("posts");
      pusher.disconnect();
    };
  }, []);

  const addLocalPost = (doc: Post) => {
    setPosts((prev) => mergeDeltaPost(prev, doc));
  };

  return { posts, addLocalPost };
}

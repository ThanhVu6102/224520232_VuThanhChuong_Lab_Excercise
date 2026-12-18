import { z } from "zod";

export const PostSchema = z.object({
  _id: z.string(),
  authorUid: z.string(),
  username: z.string().min(1),
  caption: z.string().min(1),
  mediaUrl: z.string().url(),
  createdAt: z.string().datetime(),
  likes: z.number().int().nonnegative().default(0),
  verified: z.boolean().default(false),
});

export type Post = z.infer<typeof PostSchema>;
export type PostProps = {
  post: Post;
};

export const StorySchema = z.object({
  id: z.string(),
  player: z.string().min(1),
  incidentTag: z.string().min(1),
  avatarUrl: z.string().url(),
  timestamp: z.string(),
});

export type StoryProps = z.infer<typeof StorySchema>;

export const UserCredentialSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const RegisterPayloadSchema = UserCredentialSchema.extend({
  username: z.string().min(2, "Username must be at least 2 characters").max(32),
});

export type UserCredential = z.infer<typeof UserCredentialSchema>;
export type RegisterPayload = z.infer<typeof RegisterPayloadSchema>;

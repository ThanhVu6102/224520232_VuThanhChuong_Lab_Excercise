import { Schema, model } from "mongoose";

export interface IPost {
  authorUid: string;
  username: string;
  caption: string;
  mediaUrl: string;
  likes: number;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true },
    caption: { type: String, required: true },
    mediaUrl: { type: String, required: true },
    likes: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

PostSchema.index({ createdAt: -1 });

export const Post = model<IPost>("Post", PostSchema);

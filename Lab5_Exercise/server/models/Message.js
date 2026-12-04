import mongoose from "mongoose";

export const ROOM_IDS = ["appeal-hub", "hen-ho"];

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS, index: true },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ["member", "moderator"], default: "member" },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

export const Message = mongoose.model("Message", messageSchema);

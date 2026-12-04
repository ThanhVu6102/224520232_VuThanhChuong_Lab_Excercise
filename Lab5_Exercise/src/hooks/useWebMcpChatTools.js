import { useEffect } from "react";
import { ROOMS } from "../data/evidence.js";
import { postMessage } from "../lib/api.js";
import { getIdToken } from "../lib/firebase.js";

const ROOM_IDS = ROOMS.map((r) => r.id);

// Agent input is untrusted: validate before anything else happens.
export function validateSupportMessage({ roomId, message } = {}) {
  if (!ROOM_IDS.includes(roomId)) throw new Error("Unknown roomId");
  const text = typeof message === "string" ? message.trim() : "";
  if (!text || text.length > 500)
    throw new Error("message must be 1-500 characters");
  return { roomId, text };
}

// Ex 3.2: mutating tool behind a mandatory human consent gate.
export function useWebMcpChatTools() {
  useEffect(() => {
    if (!("modelContext" in navigator)) return;
    navigator.modelContext.registerTool({
      name: "sendSupportMessage",
      description: "Post a public appeal message to a chat room",
      inputSchema: {
        type: "object",
        properties: {
          roomId: { type: "string", enum: ROOM_IDS },
          message: { type: "string", maxLength: 500 },
        },
        required: ["roomId", "message"],
      },
      annotations: { readOnlyHint: false },
      execute: async (input, client) => {
        const { roomId, text } = validateSupportMessage(input);
        const confirmed = await client.requestUserInteraction(async () =>
          window.confirm(`Post public appeal to room ${roomId}:\n"${text}"?`),
        );
        if (!confirmed) throw new Error("Action canceled by user");
        const saved = await postMessage(roomId, text, await getIdToken());
        return { content: [{ type: "text", text: `Posted ${saved._id}` }] };
      },
    });
    return () => navigator.modelContext.unregisterTool("sendSupportMessage");
  }, []);
}

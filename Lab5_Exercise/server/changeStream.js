import { Message } from "./models/Message.js";

// Pushes every inserted message to its Pusher room. Returns a stop() function.
export function startMessageStream(pusher, { retryMs = 2000 } = {}) {
  let stream;
  let timer;
  let stopped = false;

  function open() {
    stream = Message.watch([{ $match: { operationType: "insert" } }]);
    stream.on("change", async ({ fullDocument: doc }) => {
      try {
        await pusher.trigger(`room-${doc.roomId}`, "chat-message", {
          _id: doc._id.toString(), // stable React key on every client
          roomId: doc.roomId,
          text: doc.text,
          senderName: doc.senderName,
          createdAt: doc.createdAt,
        });
      } catch (err) {
        console.error("pusher.trigger failed", err.message);
      }
    });
    stream.on("error", (err) => {
      console.error("change stream error, reopening", err.message);
      stream.close().catch(() => {});
      if (!stopped) timer = setTimeout(open, retryMs);
    });
  }

  open();
  return async () => {
    stopped = true;
    clearTimeout(timer);
    await stream.close();
  };
}

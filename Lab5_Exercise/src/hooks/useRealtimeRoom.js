import { useEffect } from "react";
import Pusher from "pusher-js";
import { useAppDispatch } from "../context/AppProvider.jsx";

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return; // no credentials configured: stay offline, open no socket
    const pusher = new Pusher(key, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);
    channel.bind("chat-message", (data) => {
      dispatch({ type: "APPEND_MESSAGE", payload: data });
    });
    // Mandatory teardown: exactly one socket per mounted room.
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]); // never [messages]: that reconnects on every message
}

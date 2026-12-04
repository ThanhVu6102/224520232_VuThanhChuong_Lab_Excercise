import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { LogIn, Send } from "lucide-react";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { ROOMS } from "../data/evidence.js";
import { fetchMessages, postMessage } from "../lib/api.js";
import {
  auth,
  firebaseReady,
  getIdToken,
  signInWithGoogle,
} from "../lib/firebase.js";
import styles from "./ChatRoom.module.css";

export function ChatRoom() {
  const { roomId, messages } = useAppState();
  const dispatch = useAppDispatch();
  const [user, setUser] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useRealtimeRoom(roomId);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, []);

  // History for the room; AbortController drops stale responses on room switch.
  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(roomId, controller.signal)
      .then((list) => dispatch({ type: "LOAD_MESSAGES", payload: list }))
      .catch((err) => {
        if (err.name !== "AbortError") setError("Chat server unreachable.");
      });
    return () => controller.abort();
  }, [roomId, dispatch]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setError("");
    try {
      const saved = await postMessage(roomId, body, await getIdToken());
      dispatch({ type: "APPEND_MESSAGE", payload: saved });
      setText("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className={styles.container} aria-labelledby="chat-title">
      <div className={styles.workspace}>
        <nav className={styles.drawer} aria-label="Chat rooms">
          <h2 id="chat-title">Rooms</h2>
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              className={styles.roomBtn}
              aria-current={room.id === roomId}
              onClick={() => dispatch({ type: "SET_ROOM", payload: room.id })}
            >
              {room.label}
            </button>
          ))}
        </nav>

        <div className={styles.panel}>
          <ol className={styles.log} aria-live="polite" aria-label="Messages">
            {messages.map((m) => (
              <li key={m._id} className={styles.bubble}>
                <small>{m.senderName}</small>
                {m.text}
              </li>
            ))}
          </ol>

          {!firebaseReady && (
            <p className={styles.notice}>
              Firebase is not configured (.env). Reading works; posting needs
              Google sign-in.
            </p>
          )}
          {firebaseReady && !user && (
            <button type="button" onClick={() => signInWithGoogle()}>
              <LogIn aria-hidden="true" /> Sign in with Google
            </button>
          )}

          <form className={styles.form} onSubmit={send}>
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <input
              id="chat-input"
              value={text}
              maxLength={500}
              onChange={(e) => setText(e.target.value)}
              placeholder={user ? "Write a message" : "Sign in to post"}
              disabled={!user}
            />
            <button
              type="submit"
              className={styles.sendBtn}
              aria-label="Send message"
              disabled={!user}
            >
              <Send aria-hidden="true" />
            </button>
          </form>
          <p role="alert" className={styles.notice}>
            {error}
          </p>
        </div>
      </div>
    </section>
  );
}

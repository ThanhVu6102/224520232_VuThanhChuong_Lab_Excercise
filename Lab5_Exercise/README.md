# Lab 5: Real-Time & Agentic Web (Exercises 0-3)

Vu Thanh Chuong - 24520232

One project, client at the root (Vite + React 19) and API in `server/` (Express 5 + Mongoose 8).

| Exercise                                               | Files                                                                                                                         |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 0.1 Pure useReducer & split context                    | `src/context/appReducer.js`, `src/context/AppProvider.jsx`, `src/components/ThemeToggle.jsx`                                  |
| 0.2 Zero-effect pagination & container queries         | `src/components/EvidenceGrid.jsx`, `src/styles/global.css`                                                                    |
| 1.1 60fps reels & IntersectionObserver                 | `src/components/ReelCard.jsx`, `src/styles/Reels.css`                                                                         |
| 1.2 Express 5 & atomic `$inc`                          | `server/models/EvidenceReel.js`, `server/routes/reels.js`                                                                     |
| 2.1 Leak-free WebSocket & Firebase v10+                | `src/hooks/useRealtimeRoom.js`, `src/lib/firebase.js`, `src/components/ChatRoom.jsx`                                          |
| 2.2 Change Streams & token-verified API                | `server/changeStream.js`, `server/models/Message.js`, `server/routes/messages.js`, `server/middleware/verifyFirebaseToken.js` |
| 3.1 WebMCP read-only tool                              | `src/hooks/useEvidenceMcp.js`                                                                                                 |
| 3.2 Consent gate, llms.txt, lucide-react + CSS Modules | `src/hooks/useWebMcpChatTools.js`, `public/llms.txt`, `src/components/ChatRoom.module.css`                                    |

## Run

```
npm install
npm --prefix server install
```

Client only (works offline with seed data): `npm run dev`.

Full stack:

1. Copy `.env.example` to `.env` (client `VITE_*` keys) and to `server/.env` (server keys).
2. MongoDB must be a replica set (Atlas works) because Change Streams need one.
3. `npm --prefix server run seed`, then `npm --prefix server start`, then `npm run dev`.

Without Pusher keys the client opens no socket; without Firebase keys chat is read-only.

## Checks

- `npm run check`: lint, format, client tests, build.
- `npm --prefix server test`: API tests on an in-memory MongoDB replica set (50 concurrent endorsements, 401 guard, change stream broadcast).

## Manual checks

- Chrome DevTools > Network > WS: one connection while sending 20 messages; switching rooms closes it and opens one new.
- React DevTools Profiler: changing evidence page does not render `ThemeToggle`.
- WebMCP: needs a browser with `navigator.modelContext` (Chrome flag "WebMCP for testing"). Without it, the tools are simply not registered.

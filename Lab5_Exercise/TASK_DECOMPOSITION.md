# TASK DECOMPOSITION & WORK BREAKDOWN STRUCTURE (WBS)

**Course:** Web Application Development  
**Lab:** Lab 05 - Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web  
**Exercises:** 0 (State), 1 (Reels), 2 (Real-Time), 3 (Agentic Web)  
**Student Name:** Vu Thanh Chuong  
**Student ID:** 24520232

---

## 1. Objective

- **Exercise 0:** Replace Lab 4's monolithic FormContext with a pure `useReducer` split into State and Dispatch contexts; derive pagination during render.
- **Exercise 1:** Build a 100dvh vertical reels feed with IntersectionObserver playback and an Express 5 / Mongoose 8 atomic `$inc` endorse endpoint.
- **Exercise 2:** Leak-free Pusher hook, Firebase v10+ modular auth, MongoDB Change Streams broadcasting chat inserts behind a Firebase token guard.
- **Exercise 3:** Expose WebMCP tools (`navigator.modelContext`) with read-only hints, human consent on mutation, and `public/llms.txt`.

## 2. The 4-Stage AI Decomposition Pipeline

- **Stage 1: Functional Slicing** → One hook / component / route per task below.
- **Stage 2: Contract-First Specification** → Slide code contracts (slides 23-27) used as interfaces.
- **Stage 3: Atomic Generation** → One module at a time.
- **Stage 4: Independent Verification** → Vitest, ESLint (jsx-a11y), in-memory MongoDB replica set, DevTools.

---

## 3. Work Breakdown Structure (WBS)

### Exercise 0: State Management

| Task ID  | Task Name              | Description                                                                                                    | Git Commit Message (Atomic)                      |
| :------- | :--------------------- | :------------------------------------------------------------------------------------------------------------- | :----------------------------------------------- |
| **0.1a** | **Pure reducer**       | `appReducer` + `initialState`, no side effects, dedupe by `_id`.                                               | `feat(ex0): add pure app reducer`                |
| **0.1b** | **Split context**      | `AppStateContext` / `AppDispatchContext`, `dataset.theme` sync effect, dispatch-only `ThemeToggle`.            | `feat(ex0): split state and dispatch contexts`   |
| **0.2**  | **Derived pagination** | `EvidenceGrid` computes filter, `totalPages`, page clamp and slice in render; `@container` grid, 44px targets. | `feat(ex0): add zero-effect evidence pagination` |

### Exercise 1: Reels

| Task ID | Task Name              | Description                                                                                                                                                        | Git Commit Message (Atomic)                       |
| :------ | :--------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------ |
| **1.1** | **Reels frontend**     | `ReelCard` with IntersectionObserver 0.75, guarded `play().catch()`, pause off-screen, disconnect; scroll-snap, `object-fit: cover`, CSS marquee + reduced motion. | `feat(ex1): add intersection-observer reels feed` |
| **1.2** | **Atomic endorse API** | `EvidenceReel` schema (numeric `endorsements`), `PATCH /api/v2/reels/:id/endorse` with `$inc`, 400/404 handling.                                                   | `feat(ex1): add atomic endorse endpoint`          |

### Exercise 2: Real-Time

| Task ID  | Task Name                   | Description                                                                                                   | Git Commit Message (Atomic)                          |
| :------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------- |
| **2.1a** | **useRealtimeRoom**         | Pusher client from `VITE_PUSHER_*`, deps `[roomId, dispatch]`, full teardown.                                 | `feat(ex2): add leak-free realtime room hook`        |
| **2.1b** | **Firebase v10+ & chat UI** | Modular `initializeApp`/`getAuth`/`signInWithPopup`; `ChatRoom` with `aria-live` log.                         | `feat(ex2): add firebase modular auth and chat room` |
| **2.2**  | **Change Streams & guard**  | `Message` schema, `verifyFirebaseToken`, `Message.watch()` → `pusher.trigger` with string `_id`, auto-reopen. | `feat(ex2): stream chat inserts through pusher`      |

### Exercise 3: Agentic Web

| Task ID | Task Name                         | Description                                                                                                      | Git Commit Message (Atomic)                           |
| :------ | :-------------------------------- | :--------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------- |
| **3.1** | **searchEvidenceClips**           | Read-only WebMCP tool, feature-guarded, `unregisterTool` on unmount.                                             | `feat(ex3): register read-only evidence webmcp tool`  |
| **3.2** | **sendSupportMessage + llms.txt** | Input validation, `client.requestUserInteraction()` consent gate, `public/llms.txt`, lucide-react + CSS Modules. | `feat(ex3): add consent-gated chat tool and llms.txt` |

---

## 4. Mandatory Constraints Checklist

### Exercise 0

- [x] Reducer is pure; unknown action returns the same state object.
- [x] `ThemeToggle` reads dispatch only and does not re-render on page change (Profiler test).
- [x] No `useEffect` for pagination; keys are `item._id`.

### Exercise 1

- [x] `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`.
- [x] `play().catch()` guarded; `observer.disconnect()` on unmount.
- [x] Counter changes only via atomic `$inc`; no callbacks, no legacy connect flags.

### Exercise 2

- [x] Exactly 1 socket across 20 messages; room switch tears down the old socket.
- [x] No hard-coded keys; `.env` gitignored, `.env.example` documented.
- [x] Firebase v10+ modular SDK; POST rejected with 401 without a valid token.

### Exercise 3

- [x] Tools register only when `'modelContext' in navigator`; unregister on unmount.
- [x] Mutating tool validates input, then requires human consent before any request.
- [x] `public/llms.txt` lists tools, endpoints and agent policy.

---

## 5. Verification Log (Stage 4)

| Test Case              | Expected Result                                                            | Actual Result | Status  |
| :--------------------- | :------------------------------------------------------------------------- | :------------ | :------ |
| **Reducer purity**     | Unknown action → same object; duplicate `_id` ignored                      | As expected   | ✅ Pass |
| **Split context**      | `ThemeToggle` Profiler renders stay at 1 after 2 page changes              | 1 render      | ✅ Pass |
| **Derived pagination** | 14 clips → 3 pages; Himass filter → 2 pages, last page 1 card              | As expected   | ✅ Pass |
| **Reels lifecycle**    | In view → `play()`; out → `pause()`; unmount → `disconnect()`              | As expected   | ✅ Pass |
| **Atomic $inc**        | 50 concurrent PATCH → `endorsements === 50`                                | As expected   | ✅ Pass |
| **Socket hygiene**     | 20 messages → 1 Pusher client; room switch → unbind/unsubscribe/disconnect | As expected   | ✅ Pass |
| **Token guard**        | Missing / forged token → 401; sender from token                            | As expected   | ✅ Pass |
| **Change stream**      | Insert → `room-<id>` / `chat-message` with string `_id`                    | As expected   | ✅ Pass |
| **WebMCP read-only**   | `readOnlyHint: true`; TanVuu → 7 clips                                     | As expected   | ✅ Pass |
| **WebMCP consent**     | Decline → throws, zero fetch; bad room → rejected before consent           | As expected   | ✅ Pass |

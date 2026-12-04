# PROJECT RULES & ENGINEERING STANDARDS

**Project:** Lab 05 - Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web  
**Scope:** Exercises 0.1-0.2, 1.1-1.2, 2.1-2.2, 3.1-3.2  
**Enforcement Level:** STRICT (Zero Tolerance for Violations)

---

## 1. Foundational Principles (The AI Era Manifesto)

- **HTML** is the semantic foundation; **CSS** handles presentation.
- **JavaScript** governs reactive state & computational behavior.
- **AI** enhances developer velocity, NOT replaces foundational comprehension.
- **Generate with AI. Verify with Engineering.**

## 2. Deprecation Audit (Strictly Forbidden Anti-Patterns)

| Forbidden Pattern                                             | Mandatory Replacement                                    | Reason                           |
| :------------------------------------------------------------ | :------------------------------------------------------- | :------------------------------- |
| `class=` in JSX, inverted `dataset.theme` toggle              | `className`, `useEffect(..., [theme])` DOM sync          | React 3/6 legacy bugs            |
| Monolithic `FormContext` / single context                     | `AppStateContext` + `AppDispatchContext`                 | Re-render cascades               |
| `useState("")` for arrays, `useEffect` that slices pages      | `useState([])`, derived `totalPages` / `slice` in render | Redundant render pass            |
| `react-ticker`, MUI v4, `styled-components`, `phosphor-react` | CSS `@keyframes` marquee, CSS Modules, `lucide-react`    | Dead / EOL packages              |
| `object-fit: fill`, fixed `800px` boxes                       | `object-fit: cover`, `100dvh`, `@container`              | Distortion, broken mobile layout |
| `likes: String`, read-modify-write counters                   | `endorsements: Number` + atomic `$inc`                   | Lost updates under concurrency   |
| Mongoose callbacks, `useNewUrlParser` flags                   | `await` + Express 5 native promise errors                | Crash on Mongoose 8              |
| `useEffect(..., [messages])` around Pusher                    | `useEffect(..., [roomId, dispatch])` + full cleanup      | WebSocket leak                   |
| Hard-coded Pusher / Firebase keys                             | `import.meta.env.VITE_*`, `process.env`                  | Secret exposure (-20 pts)        |
| Firebase v8 `firebase.auth()` namespace                       | Firebase v10+ modular `initializeApp`, `getAuth`         | Not tree-shakable, removed       |

## 3. State Architecture (Ex 0.1 - 0.2)

- **Pure reducer:** `appReducer(state, action)` performs no fetch, DOM access, timers or randomness. Unknown actions return the same state object.
- **Split context:** read-only state and `dispatch` live in two providers. Components that only send actions read `useAppDispatch()` only.
- **Derived state:** filter, `totalPages`, current page clamp and visible slice are computed during render (`useMemo`), never copied into state by an effect.
- **Stable keys:** lists use `item._id`, never array index.

## 4. Reels & Backend (Ex 1.1 - 1.2)

- Feed container: `100dvh`, `scroll-snap-type: y mandatory`; videos `object-fit: cover`.
- One `IntersectionObserver({ threshold: 0.75 })` per card; `play().catch()` guarded; pause off-screen; `observer.disconnect()` on unmount.
- Ticker animates `transform: translate3d()` only and stops under `prefers-reduced-motion: reduce`.
- Counters change only through `findByIdAndUpdate(id, { $inc }, { new: true, runValidators: true })`.

## 5. Real-Time & Auth (Ex 2.1 - 2.2)

- Exactly one Pusher client per mounted room; teardown calls `unbind_all()`, `unsubscribe()`, `disconnect()`.
- Server posts are accepted only with a valid Firebase ID token; sender identity comes from the token, never the body.
- Change Stream watches `insert` events, sends `_id` as string, reopens itself after errors.

## 6. Agentic Web (Ex 3.1 - 3.2)

- Tools register only when `'modelContext' in navigator`, and unregister on unmount.
- Read-only tools carry `readOnlyHint: true`. Every mutating tool validates input, then awaits `client.requestUserInteraction()` before any network call.
- Agent and chat text is untrusted data: rendered as React text only, never as HTML.
- `public/llms.txt` documents tools, endpoints and agent policy.

## 7. Accessibility (WCAG 2.2 AA)

- Interactive targets at least 44x44 px; visible `:focus-visible` outline.
- Icon buttons have `aria-label`; toggles use `aria-pressed`; current tab/room uses `aria-current`.
- Chat log uses `aria-live="polite"`; errors use `role="alert"`.

## 8. Git & Commit Standards

- **Atomic Commits:** Each commit represents exactly one logical change.
- **Conventional Commits:** `<type>(<scope>): <description>`, e.g. `feat(ex0): add split context provider`.
- **No Verified Code, No Commit:** run `npm run check` and `npm --prefix server test` first.
- `.env` is gitignored; only `.env.example` is committed.

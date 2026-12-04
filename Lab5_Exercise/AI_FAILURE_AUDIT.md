# AI FAILURE MODE AUDIT

**Project:** Lab 05 - Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web  
**Author:** Vu Thanh Chuong - 24520232 - CTTT2024  
**Date:** December 4, 2026

---

## Purpose

This document records defects found in AI-generated code (Claude Code) while implementing Lab 5 Exercises 0-3. Each entry lists the failure, risk, detection method and verified fix. Only defects that actually occurred are recorded.

**Rule:** _AI generates probabilistic code; Developers provide deterministic verification._

---

## Failure 01: Container Query on the Container Itself

**File Affected:** `src/components/ChatRoom.module.css`

### AI-Generated Code (FAILURE)

```css
.workspace {
  container-type: inline-size;
  container-name: chatWorkspace;
  display: grid;
  grid-template-columns: 220px 1fr;
}
@container chatWorkspace (max-width: 600px) {
  .workspace {
    grid-template-columns: 1fr;
  }
}
```

### Risk

- **Type:** Broken responsive layout
- **Severity:** MEDIUM
- **Impact:** An element cannot respond to its own container query. The rule never matches, so the room drawer never stacks below 600px and the chat panel is squeezed on phones.

### Detection

- Code review against the CSS Containment spec: `@container` selects the nearest _ancestor_ container.

### Verified Refactor

```css
.container {
  container-type: inline-size;
  container-name: chatWorkspace;
}
.workspace {
  display: grid;
  grid-template-columns: 220px 1fr;
}
@container chatWorkspace (max-width: 600px) {
  .workspace {
    grid-template-columns: 1fr;
  }
}
```

`ChatRoom.jsx` wraps the grid in `<section className={styles.container}>`.

- **Status:** ✅ Resolved

---

## Failure 02: Dependency Version Drift (Mongoose 9 instead of 8)

**File Affected:** `server/package.json`

### AI Action (FAILURE)

```bash
npm install express mongoose pusher firebase-admin
```

### Risk

- **Type:** Specification violation / breaking-change exposure
- **Severity:** MEDIUM
- **Impact:** An unpinned install resolved `mongoose@^9`, while the lab contract is Mongoose 8. Major versions change defaults and removed APIs; grading and the code contract assume 8.

### Detection

- Reviewed the `dependencies` block written to `server/package.json` after install.

### Verified Refactor

```bash
npm install mongoose@8
```

- **Status:** ✅ Resolved (`mongoose` pinned to `^8`)

---

## Failure 03: Video Without Captions Track

**File Affected:** `src/components/ReelCard.jsx`

### AI-Generated Code (FAILURE)

```jsx
<video ref={videoRef} src={reel.videoUrl} muted loop playsInline />
```

### Risk

- **Type:** Accessibility (WCAG 2.2 SC 1.2.2 Captions)
- **Severity:** MEDIUM
- **Impact:** Deaf and hard-of-hearing users get no text alternative for the audio.

### Detection

- `npm run lint` failed with `jsx-a11y/media-has-caption`.

### Verified Refactor

```jsx
<video ...>
  <track kind="captions" srcLang="en" label="English"
         src={reel.captionsUrl ?? "/captions/handcam.vtt"} />
</video>
```

- **Status:** ✅ Resolved (`lint` passes with `--max-warnings 0`)

---

## Failure 04: Test Teardown Order Hides Tool Unregistration

**File Affected:** `src/lab5.test.jsx`

### AI-Generated Code (FAILURE)

```javascript
afterEach(() => {
  vi.unstubAllGlobals();
  delete navigator.modelContext; // runs before React unmounts the app
});
```

### Risk

- **Type:** False test failure / unverified cleanup path
- **Severity:** LOW
- **Impact:** The fake `navigator.modelContext` was removed before Testing Library unmounted the app, so `unregisterTool()` crashed during cleanup and the unmount path was not actually verified.

### Detection

- `vitest` reported `TypeError: Cannot read properties of undefined (reading 'unregisterTool')`.

### Verified Refactor

```javascript
afterEach(() => {
  cleanup(); // unmount first: tools unregister while modelContext still exists
  vi.unstubAllGlobals();
  delete navigator.modelContext;
});
```

- **Status:** ✅ Resolved (test asserts `unregisterTool` was called for both tools)

---

## Summary

| #   | Failure                       | Type          | Severity | Detection             | Fix                       |
| :-- | :---------------------------- | :------------ | :------- | :-------------------- | :------------------------ |
| 1   | Self-referencing `@container` | Layout        | MEDIUM   | Spec review           | Wrapper container element |
| 2   | Mongoose 9 installed          | Version drift | MEDIUM   | `package.json` review | Pin `mongoose@8`          |
| 3   | `<video>` without `<track>`   | Accessibility | MEDIUM   | ESLint jsx-a11y       | Captions track            |
| 4   | Teardown order in tests       | Test validity | LOW      | Vitest failure        | `cleanup()` first         |

---

## Slide 29 Checklist (patterns checked, not found in final code)

| Pattern                                    | Check                                                                                            |
| :----------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `useEffect(..., [messages])` around Pusher | Hook deps are `[roomId, dispatch]`; test proves 1 socket across 20 messages                      |
| Firebase v8 `firebase.auth()`              | Only `firebase/app` and `firebase/auth` modular imports                                          |
| Mongoose callbacks / `useNewUrlParser`     | All queries use `await`; `mongoose.connect(uri)` only                                            |
| `react-ticker`, MUI v4                     | Not installed; CSS `@keyframes marquee`                                                          |
| Mutating WebMCP tool without consent       | `sendSupportMessage` awaits `client.requestUserInteraction()`; test proves decline sends nothing |

**Verification is the developer's responsibility — not the AI's.**

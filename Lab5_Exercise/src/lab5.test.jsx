import { Profiler } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const pusherInstances = [];
vi.mock("pusher-js", () => ({
  default: class FakePusher {
    constructor(key) {
      this.key = key;
      this.handlers = {};
      this.disconnect = vi.fn();
      this.unsubscribe = vi.fn();
      this.channel = {
        bind: (event, fn) => (this.handlers[event] = fn),
        unbind_all: vi.fn(),
      };
      pusherInstances.push(this);
    }
    subscribe(name) {
      this.channelName = name;
      return this.channel;
    }
  },
}));

import App from "./App.jsx";
import { AppProvider } from "./context/AppProvider.jsx";
import { appReducer, initialState } from "./context/appReducer.js";
import { ThemeToggle } from "./components/ThemeToggle.jsx";
import { EvidenceGrid } from "./components/EvidenceGrid.jsx";
import { ReelCard } from "./components/ReelCard.jsx";
import { ChatRoom } from "./components/ChatRoom.jsx";
import { seedEvidence } from "./data/evidence.js";

let fetchMock;
beforeEach(() => {
  fetchMock = vi.fn(async () => ({
    ok: false,
    status: 503,
    json: async () => ({}),
  }));
  vi.stubGlobal("fetch", fetchMock);
  // jsdom has no IntersectionObserver; the reels test replaces this stub.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  pusherInstances.length = 0;
});
afterEach(() => {
  cleanup(); // unmount (and unregister tools) before removing the fake modelContext
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  delete navigator.modelContext;
});

describe("Ex 0.1 pure reducer + split context", () => {
  it("reducer is pure and dedupes stream messages", () => {
    const frozen = Object.freeze({ ...initialState });
    expect(appReducer(frozen, { type: "UNKNOWN" })).toBe(frozen);
    const msg = { _id: "m1", text: "hi" };
    const once = appReducer(frozen, { type: "APPEND_MESSAGE", payload: msg });
    expect(appReducer(once, { type: "APPEND_MESSAGE", payload: msg })).toBe(
      once,
    );
    expect(
      appReducer(
        { ...frozen, currentPage: 3 },
        { type: "SET_FILTER", payload: "TanVuu" },
      ).currentPage,
    ).toBe(1);
  });

  it("ThemeToggle never re-renders when the page changes", async () => {
    const onRender = vi.fn();
    render(
      <AppProvider>
        <Profiler id="toggle" onRender={onRender}>
          <ThemeToggle />
        </Profiler>
        <EvidenceGrid />
      </AppProvider>,
    );
    expect(onRender).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 3 of 3")).toBeTruthy();
    expect(onRender).toHaveBeenCalledTimes(1);
    await userEvent.click(
      screen.getByRole("button", { name: "Toggle colour theme" }),
    );
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});

describe("Ex 0.2 derived pagination", () => {
  it("slices and filters during render", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <EvidenceGrid />
      </AppProvider>,
    );
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByText("Page 1 of 3")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Player"), "Himass");
    expect(screen.getByText("Page 1 of 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Next page" }).disabled).toBe(
      true,
    );
  });
});

describe("Ex 1.1 reels", () => {
  it("plays in view, pauses off-screen, disconnects on unmount, endorses", async () => {
    let ioCallback;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb, opts) {
          ioCallback = cb;
          expect(opts.threshold).toBe(0.75);
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValue(new Error("NotAllowedError"));
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});
    const reel = seedEvidence[0];
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ ...reel, endorsements: 1 }),
    });

    function Wrapper() {
      return (
        <AppProvider>
          <ReelCard reel={reel} />
        </AppProvider>
      );
    }
    const { unmount } = render(<Wrapper />);
    await act(async () => ioCallback([{ isIntersecting: true }]));
    expect(play).toHaveBeenCalled(); // rejection swallowed, no crash
    act(() => ioCallback([{ isIntersecting: false }]));
    expect(pause).toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: /Endorse/ }));
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v2/reels/${reel._id}/endorse`,
      expect.objectContaining({ method: "PATCH" }),
    );
    expect(screen.getByRole("status").textContent).toBe(
      "Endorsement recorded.",
    );
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});

describe("Ex 2.1 leak-free realtime room", () => {
  it("keeps exactly one socket across 20 messages and tears down on room switch", async () => {
    vi.stubEnv("VITE_PUSHER_KEY", "test-key");
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] });
    render(
      <AppProvider>
        <ChatRoom />
      </AppProvider>,
    );
    expect(pusherInstances).toHaveLength(1);
    const first = pusherInstances[0];
    expect(first.channelName).toBe("room-appeal-hub");
    act(() => {
      for (let i = 0; i < 20; i++)
        first.handlers["chat-message"]({
          _id: `m${i}`,
          text: `msg ${i}`,
          senderName: "A",
        });
    });
    const log = screen.getByRole("list", { name: "Messages" });
    expect(within(log).getAllByRole("listitem")).toHaveLength(20);
    expect(log.getAttribute("aria-live")).toBe("polite");
    expect(pusherInstances).toHaveLength(1);

    await userEvent.click(
      screen.getByRole("button", { name: "Hen Ho Nhung Khong Yeu" }),
    );
    expect(first.channel.unbind_all).toHaveBeenCalled();
    expect(first.unsubscribe).toHaveBeenCalledWith("room-appeal-hub");
    expect(first.disconnect).toHaveBeenCalled();
    expect(pusherInstances).toHaveLength(2);
    expect(pusherInstances[1].channelName).toBe("room-hen-ho");
  });

  it("opens no socket when no key is configured", () => {
    vi.stubEnv("VITE_PUSHER_KEY", "");
    render(
      <AppProvider>
        <ChatRoom />
      </AppProvider>,
    );
    expect(pusherInstances).toHaveLength(0);
  });
});

describe("Ex 3 WebMCP tools", () => {
  function installModelContext() {
    const tools = {};
    navigator.modelContext = {
      registerTool: vi.fn((tool) => (tools[tool.name] = tool)),
      unregisterTool: vi.fn((name) => delete tools[name]),
    };
    return tools;
  }

  it("registers a read-only search tool and unregisters on unmount", async () => {
    const tools = installModelContext();
    const { unmount } = render(<App />);
    const search = tools.searchEvidenceClips;
    expect(search.annotations.readOnlyHint).toBe(true);
    const result = await search.execute({ player: "TanVuu" });
    const clips = JSON.parse(result.content[0].text);
    expect(clips).toHaveLength(7);
    expect(clips.every((c) => c.tag === "TanVuu")).toBe(true);
    unmount();
    expect(navigator.modelContext.unregisterTool).toHaveBeenCalledWith(
      "searchEvidenceClips",
    );
    expect(navigator.modelContext.unregisterTool).toHaveBeenCalledWith(
      "sendSupportMessage",
    );
  });

  it("sendSupportMessage asks the human first and stops on decline", async () => {
    const tools = installModelContext();
    render(<App />);
    const send = tools.sendSupportMessage;
    expect(send.annotations.readOnlyHint).toBe(false);
    const client = { requestUserInteraction: vi.fn((cb) => cb()) };
    vi.stubGlobal(
      "confirm",
      vi.fn(() => false),
    );
    fetchMock.mockClear();

    await expect(
      send.execute({ roomId: "appeal-hub", message: "Free them" }, client),
    ).rejects.toThrow("Action canceled by user");
    expect(client.requestUserInteraction).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();

    await expect(
      send.execute({ roomId: "evil-room", message: "x" }, client),
    ).rejects.toThrow("Unknown roomId");
    expect(client.requestUserInteraction).toHaveBeenCalledTimes(1);
  });
});

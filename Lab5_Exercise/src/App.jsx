import { useEffect } from "react";
import {
  AppProvider,
  useAppDispatch,
  useAppState,
} from "./context/AppProvider.jsx";
import { ThemeToggle } from "./components/ThemeToggle.jsx";
import { EvidenceGrid } from "./components/EvidenceGrid.jsx";
import { ReelsFeed } from "./components/ReelCard.jsx";
import { ChatRoom } from "./components/ChatRoom.jsx";
import { useEvidenceMcp } from "./hooks/useEvidenceMcp.js";
import { useWebMcpChatTools } from "./hooks/useWebMcpChatTools.js";
import { fetchReels } from "./lib/api.js";

const TABS = [
  { id: "reels", label: "Reels" },
  { id: "evidence", label: "Evidence" },
  { id: "chat", label: "Chat" },
];

function Shell() {
  const { activeTab, evidenceList } = useAppState();
  const dispatch = useAppDispatch();
  useEvidenceMcp();
  useWebMcpChatTools();

  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then((list) => {
        if (list.length) dispatch({ type: "LOAD_EVIDENCE", payload: list });
      })
      // shortcut: API down keeps the offline seed data; add a banner if needed.
      .catch(() => {});
    return () => controller.abort();
  }, [dispatch]);

  return (
    <>
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu</h1>
        <nav aria-label="Sections" className="tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={tab.id === activeTab ? "page" : undefined}
              onClick={() => dispatch({ type: "SET_TAB", payload: tab.id })}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <ThemeToggle />
      </header>
      <main>
        {activeTab === "reels" && <ReelsFeed reels={evidenceList} />}
        {activeTab === "evidence" && <EvidenceGrid />}
        {activeTab === "chat" && <ChatRoom />}
      </main>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

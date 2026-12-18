import React, { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { AuthModal } from "./components/AuthModal";
import { EvidenceUploadForm } from "./components/EvidenceUploadForm";
import { PostStream } from "./components/PostStream";
import { StoriesStrip } from "./components/StoriesStrip";
import { useSocialFeed } from "./hooks/useSocialFeed";
import { firebaseReady, signInWithGoogle, signOutUser, subscribeAuth } from "./lib/firebase";
import type { Post, StoryProps } from "./types/post";

const INITIAL_STORIES: StoryProps[] = [
  {
    id: "story-1",
    player: "Himass",
    incidentTag: "Round 4 POV",
    avatarUrl: "https://placehold.co/64x64/1e293b/38bdf8?text=HM",
    timestamp: "2m ago",
  },
  {
    id: "story-2",
    player: "TanVuu",
    incidentTag: "Comms Log",
    avatarUrl: "https://placehold.co/64x64/1e293b/34d399?text=TV",
    timestamp: "9m ago",
  },
];

const INITIAL_POSTS: Post[] = [
  {
    _id: "seed-post-1",
    authorUid: "mod-s3t-01",
    username: "S3T_Moderator",
    caption: "#JusticeForHimassTanVuu — Verified match replay frame & timestamp audit.",
    mediaUrl: "https://placehold.co/800x450/0f172a/38bdf8?text=Verified+Evidence+Dossier",
    createdAt: "2026-12-18T08:00:00.000Z",
    likes: 12,
    verified: true,
  },
];

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [localProfile, setLocalProfile] = useState<{ username: string; email: string } | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { posts, addLocalPost } = useSocialFeed(INITIAL_POSTS);

  // Subscribe once on mount — zero keystroke re-subscriptions.
  useEffect(() => {
    return subscribeAuth(setUser);
  }, []);

  const activeUsername = user?.displayName ?? localProfile?.username ?? "GuestReporter";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>#JusticeForHimassTanVuu Social Evidence Feed</h1>
          <p className="subtitle">S3T Lab 6 — React 19 Strict + Direct Signed Media</p>
        </div>

        <div className="header-actions">
          {user ? (
            <button type="button" className="btn-ghost" onClick={() => void signOutUser()}>
              Sign out ({activeUsername})
            </button>
          ) : (
            <>
              {firebaseReady && (
                <button type="button" className="btn-primary" onClick={() => void signInWithGoogle()}>
                  Sign in with Google
                </button>
              )}
              <button type="button" className="btn-ghost" onClick={() => setAuthModalOpen(true)}>
                Reporter Login
              </button>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        <StoriesStrip stories={INITIAL_STORIES} />
        <EvidenceUploadForm username={activeUsername} onPostCreated={addLocalPost} />
        <PostStream posts={posts} />
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSubmitProfile={setLocalProfile}
      />
    </div>
  );
};

export default App;

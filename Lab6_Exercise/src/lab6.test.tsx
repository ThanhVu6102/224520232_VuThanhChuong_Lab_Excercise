import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EvidencePostCard } from "./components/EvidencePostCard";
import { MediaUpload } from "./components/MediaUpload";
import { mergeDeltaPost } from "./hooks/useSocialFeed";
import { initObservability, trackCoreWebVitals } from "./lib/observability";
import { PostSchema, RegisterPayloadSchema, type Post } from "./types/post";

const samplePost: Post = {
  _id: "post-1",
  authorUid: "uid-1",
  username: "HimassReporter",
  caption: "Match replay evidence",
  mediaUrl: "https://cdn.example.com/evidence/1.png",
  createdAt: "2026-12-18T08:00:00.000Z",
  likes: 3,
  verified: false,
};

describe("Lab 6 Frontend (Exercises 0.1–0.2 & Sprints 1–2)", () => {
  it("validates PostSchema and RegisterPayloadSchema with Zod", () => {
    expect(PostSchema.safeParse(samplePost).success).toBe(true);
    expect(
      RegisterPayloadSchema.safeParse({
        username: "chuong",
        email: "chuong@uit.edu.vn",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("deduplicates incoming delta posts by _id", () => {
    const first = mergeDeltaPost([samplePost], samplePost);
    expect(first).toHaveLength(1);

    const secondPost: Post = { ...samplePost, _id: "post-2", caption: "New angle" };
    const merged = mergeDeltaPost(first, secondPost);
    expect(merged.map((p) => p._id)).toEqual(["post-2", "post-1"]);
  });

  it("renders accessible semantic buttons with aria-pressed on EvidencePostCard", () => {
    render(<EvidencePostCard post={samplePost} />);
    const verifyBtn = screen.getByRole("button", { name: /Verify evidence from HimassReporter/i });
    expect(verifyBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(verifyBtn);
    expect(verifyBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("rejects files > 5MB in MediaUpload without calling fetch", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<MediaUpload onUploaded={vi.fn()} />);

    const input = screen.getByLabelText(/Upload Verified Evidence/i);
    const bigFile = new File([new Uint8Array(6 * 1024 * 1024)], "big.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [bigFile] } });

    expect(screen.getByRole("alert")).toHaveTextContent("File exceeds 5MB limit.");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("validates Core Web Vitals budgets and skips Sentry init when DSN is unset", () => {
    expect(initObservability()).toBe(false);
    expect(trackCoreWebVitals({ name: "LCP", value: 1800 })).toBe(true);
    expect(trackCoreWebVitals({ name: "INP", value: 250 })).toBe(false);
    expect(trackCoreWebVitals({ name: "CLS", value: 0.05 })).toBe(true);
  });
});

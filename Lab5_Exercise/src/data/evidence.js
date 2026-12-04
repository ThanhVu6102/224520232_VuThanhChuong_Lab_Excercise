// Offline seed so the UI works before the API is running; server/seed.js inserts the same shape.
const VIDEOS = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4",
];
const STAGES = ["Group Stage", "Semi Final", "Grand Final"];

export const ROOMS = [
  { id: "appeal-hub", label: "Community Appeal Hub" },
  { id: "hen-ho", label: "Hen Ho Nhung Khong Yeu" },
];

export const seedEvidence = Array.from({ length: 14 }, (_, i) => {
  const player = i % 2 === 0 ? "Himass" : "TanVuu";
  return {
    _id: `seed-${i + 1}`,
    title: `${player} handcam POV #${Math.floor(i / 2) + 1}`,
    tag: player,
    stage: STAGES[i % STAGES.length],
    videoUrl: VIDEOS[i % VIDEOS.length],
    fps: 60 - (i % 4) * 0.2,
    verticalRecoilDeg: 12 + (i % 5) * 0.8,
    endorsements: 0,
  };
});

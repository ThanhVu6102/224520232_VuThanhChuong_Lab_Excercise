import { useEffect, useEffectEvent } from "react";
import { useAppState } from "../context/AppProvider.jsx";

const asText = (value) => ({
  content: [{ type: "text", text: JSON.stringify(value) }],
});

// Ex 3.1: read-only tool so a browser agent can inspect client-side evidence.
export function useEvidenceMcp() {
  const { evidenceList } = useAppState();

  // Effect Event reads the latest list without re-registering the tool.
  const queryClips = useEffectEvent((player) =>
    evidenceList
      .filter((c) => !player || c.tag.toLowerCase() === player.toLowerCase())
      .map(({ _id, title, tag, stage, fps, verticalRecoilDeg }) => ({
        _id,
        title,
        tag,
        stage,
        fps,
        verticalRecoilDeg,
      })),
  );

  useEffect(() => {
    if (!("modelContext" in navigator)) return;
    navigator.modelContext.registerTool({
      name: "searchEvidenceClips",
      description: "Query FPS telemetry and handcam clips by player",
      inputSchema: {
        type: "object",
        properties: {
          player: { type: "string", enum: ["Himass", "TanVuu"] },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async ({ player } = {}) => asText(queryClips(player)),
    });
    return () => navigator.modelContext.unregisterTool("searchEvidenceClips");
  }, []);
}

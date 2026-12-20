import { tool } from "ai";
import { z } from "zod";
import { scanEnvLeaks, scanWcagButtons } from "../mcp-audit-server/src/audit.ts";

export const scanSecretsTool = tool({
  description: "Read-only scan of project source files for hardcoded secrets or dead Heroku URLs.",
  inputSchema: z.object({ dir: z.string().min(1) }),
  execute: async ({ dir }) => {
    const findings = await scanEnvLeaks(dir);
    return { leakCount: findings.length, findings };
  },
});

export const auditWcagTool = tool({
  description: "Read-only WCAG 2.2 AA scan for clickable <div>, <center> tags, and legacy ReactDOM.render.",
  inputSchema: z.object({ dir: z.string().min(1) }),
  execute: async ({ dir }) => {
    const violations = await scanWcagButtons(dir);
    return { violationCount: violations.length, violations };
  },
});

export const applyPatchTool = tool({
  description: "Mutating tool that proposes a unified accessibility patch. Requires human approval.",
  inputSchema: z.object({
    file: z.string().min(1),
    summary: z.string().min(1),
    patch: z.string().min(1),
  }),
  needsApproval: true,
  execute: async ({ file, summary, patch }) => {
    return {
      status: "approved-patch-ready",
      file,
      summary,
      patchPreviewLines: patch.split("\n").length,
    };
  },
});

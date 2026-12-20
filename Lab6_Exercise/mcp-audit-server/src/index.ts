import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { scanEnvLeaks, scanWcagButtons } from "./audit.ts";

export function createAuditServer() {
  const server = new McpServer({
    name: "mcp-audit-server",
    version: "2.0.0",
  });

  server.registerTool(
    "check_env_leaks",
    {
      description: "Scans project src/ for hardcoded API keys, secrets, or dead Heroku URLs",
      inputSchema: z.object({ dir: z.string().min(1) }),
      outputSchema: z.object({
        leakCount: z.number().int().nonnegative(),
        findings: z.array(
          z.object({
            file: z.string(),
            rule: z.string(),
            detail: z.string(),
          }),
        ),
      }),
    },
    async ({ dir }) => {
      console.error(`[INFO] Scanning directory ${dir} for leaks...`);
      try {
        const findings = await scanEnvLeaks(dir);
        const text =
          findings.length === 0
            ? "Clean: Zero leaked credentials detected."
            : `Detected ${findings.length} potential leak(s).`;
        return {
          content: [{ type: "text", text }],
          structuredContent: { leakCount: findings.length, findings },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          isError: true,
          content: [{ type: "text", text: `Scan failed: ${msg}` }],
        };
      }
    },
  );

  server.registerTool(
    "audit_wcag_buttons",
    {
      description: "Scans frontend JSX/TSX components for clickable <div> tags, <center> tags, or legacy ReactDOM.render",
      inputSchema: z.object({ dir: z.string().min(1) }),
      outputSchema: z.object({
        violationCount: z.number().int().nonnegative(),
        violations: z.array(
          z.object({
            file: z.string(),
            rule: z.string(),
            detail: z.string(),
          }),
        ),
      }),
    },
    async ({ dir }) => {
      console.error(`[INFO] Auditing WCAG button semantics in ${dir}...`);
      try {
        const violations = await scanWcagButtons(dir);
        const text =
          violations.length === 0
            ? "Clean: All interactive elements use semantic <button> tags."
            : `Found ${violations.length} WCAG/legacy violation(s).`;
        return {
          content: [{ type: "text", text }],
          structuredContent: { violationCount: violations.length, violations },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          isError: true,
          content: [{ type: "text", text: `WCAG audit failed: ${msg}` }],
        };
      }
    },
  );

  server.registerTool(
    "propose_a11y_patch",
    {
      description:
        "Generates a unified diff patch for detected WCAG 2.2 AA violations. Mutating action: requires user-approval before applying.",
      inputSchema: z.object({
        file: z.string().min(1),
        target: z.string().min(1),
        replacement: z.string().min(1),
      }),
      outputSchema: z.object({
        requiresUserApproval: z.literal(true),
        file: z.string(),
        unifiedDiff: z.string(),
      }),
    },
    async ({ file, target, replacement }) => {
      console.error(`[INFO] Generating unified a11y patch proposal for ${file}...`);
      const unifiedDiff = [`--- a/${file}`, `+++ b/${file}`, `@@ -1 +1 @@`, `-${target}`, `+${replacement}`].join("\n");
      return {
        content: [{ type: "text", text: unifiedDiff }],
        structuredContent: { requiresUserApproval: true as const, file, unifiedDiff },
      };
    },
  );

  return server;
}

const isMain = process.argv[1]?.endsWith("index.ts") || process.argv[1]?.endsWith("index.js");
if (isMain) {
  const server = createAuditServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

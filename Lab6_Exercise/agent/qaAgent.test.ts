import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { applyPatchTool, auditWcagTool, scanSecretsTool } from "./mcpTools.ts";
import { MAX_QA_STEPS, createQaAgent, qaAgentConfig } from "./qaAgent.ts";

describe("Exercise 2.2 Bounded ToolLoopAgent QA Controller", () => {
  it("enforces bounded stepCountIs(15) and user-approval gate on applyPatch", () => {
    expect(MAX_QA_STEPS).toBe(15);
    expect(qaAgentConfig.toolApproval.applyPatch).toBe("user-approval");
    expect(applyPatchTool.needsApproval).toBe(true);

    const agent = createQaAgent();
    expect(agent).toBeDefined();
  });

  it("executes read-only scanSecrets and auditWcag tools cleanly on src/", async () => {
    const srcDir = path.resolve(import.meta.dirname, "../src");
    const secrets = await scanSecretsTool.execute!(
      { dir: srcDir },
      { toolCallId: "t1", messages: [] },
    );
    const wcag = await auditWcagTool.execute!(
      { dir: srcDir },
      { toolCallId: "t2", messages: [] },
    );

    expect(secrets).toEqual({ leakCount: 0, findings: [] });
    expect(wcag).toEqual({ violationCount: 0, violations: [] });
  });
});

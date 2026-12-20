import { ToolLoopAgent, stepCountIs } from "ai";
import { applyPatchTool, auditWcagTool, scanSecretsTool } from "./mcpTools.ts";

export const MAX_QA_STEPS = 15;

export const qaAgentConfig = {
  model: "anthropic/claude-3-5-sonnet-20241022",
  instructions:
    "Autonomously audit project files for WCAG 2.2 AA violations and secret leaks. Never apply patches without approval.",
  tools: {
    scanSecrets: scanSecretsTool,
    auditWcag: auditWcagTool,
    applyPatch: applyPatchTool,
  },
  stopWhen: stepCountIs(MAX_QA_STEPS),
  toolApproval: {
    applyPatch: "user-approval" as const,
  },
};

export function createQaAgent() {
  return new ToolLoopAgent({
    model: qaAgentConfig.model,
    instructions: qaAgentConfig.instructions,
    tools: qaAgentConfig.tools,
    stopWhen: qaAgentConfig.stopWhen,
  });
}

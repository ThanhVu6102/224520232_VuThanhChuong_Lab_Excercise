# AI_FAILURE_AUDIT.md — Lab 6 Hallucination & Engineering Audit Log

Structured 4-part post-mortem of real AI generation / configuration failures encountered and verified during Lab 6.

## Incident 1 — MCP v2 `StdioServerTransport` Import Path Drift
- **(1) Prompt issued:** Scaffold `mcp-audit-server/src/index.ts` using `@modelcontextprotocol/server` v2 and `StdioServerTransport`.
- **(2) Faulty AI output:** `import { McpServer, StdioServerTransport } from "@modelcontextprotocol/server";`
- **(3) Architectural root-cause explanation:** In `@modelcontextprotocol/server` v2, `StdioServerTransport` is exported from the dedicated `@modelcontextprotocol/server/stdio` subpath rather than the package root barrel. `tsc --noEmit` flagged `TS2305: Module '"@modelcontextprotocol/server"' has no exported member 'StdioServerTransport'`.
- **(4) Verified manual fix applied:** Updated import to `import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";` and re-ran `tsc --noEmit` + `vitest run` (2/2 passing).

## Incident 2 — Missing Vite Client Ambient Types (`import.meta.env`)
- **(1) Prompt issued:** Migrate `src/lib/firebase.ts` and `src/hooks/useSocialFeed.ts` to TypeScript strict mode reading `import.meta.env.VITE_*`.
- **(2) Faulty AI output:** Omitted `src/vite-env.d.ts` while enabling `strict: true` in `tsconfig.json`.
- **(3) Architectural root-cause explanation:** Without `/// <reference types="vite/client" />`, TypeScript's standard `ImportMeta` interface does not include `.env`, causing `TS2339: Property 'env' does not exist on type 'ImportMeta'`.
- **(4) Verified manual fix applied:** Added `src/vite-env.d.ts` with `/// <reference types="vite/client" />` and verified `tsc --noEmit` passes with 0 errors.

## Incident 3 — Vitest Monorepo Config Inheritance Failure
- **(1) Prompt issued:** Run `vitest run` inside `Lab6_Exercise/mcp-audit-server`.
- **(2) Faulty AI output:** Omitted a local `mcp-audit-server/vitest.config.ts`.
- **(3) Architectural root-cause explanation:** Vitest walked up the directory tree and inherited `Lab6_Exercise/vite.config.ts`, attempting to load `./src/test-setup.ts` (DOM setup) in a Node-only MCP server package.
- **(4) Verified manual fix applied:** Created `mcp-audit-server/vitest.config.ts` with `environment: "node"` and `include: ["src/**/*.test.ts"]`.

## Incident 4 — AI SDK v6 `stepCountIs` vs Deprecated `maxSteps`
- **(1) Prompt issued:** Configure bounded `ToolLoopAgent` in `agent/qaAgent.ts` with a 15-step cap.
- **(2) Faulty AI output:** Older training priors often emit `maxSteps: 15` or `isStepCount(15)` instead of the current AI SDK `stepCountIs(15)` predicate.
- **(3) Architectural root-cause explanation:** Unbounded or misconfigured loop limits risk runaway token spend; `ToolLoopAgent` requires `stopWhen: stepCountIs(15)` plus explicit `needsApproval: true` on mutating tools.
- **(4) Verified manual fix applied:** Verified against installed `ai` package types via `tsc --noEmit` and `agent/qaAgent.test.ts`.

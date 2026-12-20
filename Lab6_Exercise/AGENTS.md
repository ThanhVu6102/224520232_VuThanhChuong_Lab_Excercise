# AGENTS.md — Linux Foundation AAIF Standard Configuration

## Approved Technology Stack
- Frontend: React 19 (`createRoot`), TypeScript strict mode, Zod v4 runtime schemas, Vite 8
- Backend: Express 5 (`async/await` native error propagation), Mongoose 8, Cloudflare R2 / AWS S3 Presigner, Multer >= 2.3.0
- Agent Tooling: `@modelcontextprotocol/server` v2 (`StdioServerTransport`), AI SDK `ToolLoopAgent` (`stepCountIs(15)`, `needsApproval` / `toolApproval`)
- Observability & Testing: `@sentry/react`, Vitest, Playwright

## Mandatory Verification Pipeline
1. Run `npm run typecheck` (`tsc --noEmit`) with 0 errors across frontend, `server/`, `mcp-audit-server/`, and `agent/`.
2. Run `npm run lint` (`eslint . --max-warnings 0`) with 0 warnings.
3. Run `npm run test` (Vitest unit & integration suites).
4. Run `npx playwright test` (E2E accessibility & feed interaction tests).

## Strictly Forbidden Patterns
- DO NOT import `gridfs-stream` or `multer-gridfs-storage`.
- DO NOT invoke legacy `ReactDOM.render(...)` or import Node-only `form-data` in browser bundles.
- DO NOT use Firebase v8 namespaced SDK (`firebase.auth()`) or keystroke-dependent auth `useEffect` hooks.
- DO NOT commit plaintext secrets, `.env` files, or dead `*.herokuapp.com` URLs.
- DO NOT deploy unbounded agent loops or mutating agent tools without human-in-the-loop approval.

import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { scanEnvLeaks, scanWcagButtons } from "./audit.ts";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.map((d) => fs.rm(d, { recursive: true, force: true })));
  tempDirs.length = 0;
});

describe("MCP Audit Server v2 tools", () => {
  it("detects leaked Heroku URLs and clickable <div> violations", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mcp-audit-"));
    tempDirs.push(dir);

    await fs.writeFile(
      path.join(dir, "bad.tsx"),
      `export const Bad = () => <div onClick={() => {}}><center>https://old.herokuapp.com/api</center></div>;`,
      "utf8",
    );

    const leaks = await scanEnvLeaks(dir);
    const wcag = await scanWcagButtons(dir);
    expect(leaks.some((f) => f.rule === "dead-heroku-url")).toBe(true);
    expect(wcag.some((f) => f.rule === "clickable-div")).toBe(true);
    expect(wcag.some((f) => f.rule === "obsolete-center-tag")).toBe(true);
  });

  it("reports zero violations on Lab6_Exercise/src", async () => {
    const srcDir = path.resolve(import.meta.dirname, "../../src");
    const leaks = await scanEnvLeaks(srcDir);
    const wcag = await scanWcagButtons(srcDir);
    expect(leaks).toHaveLength(0);
    expect(wcag).toHaveLength(0);
  });
});

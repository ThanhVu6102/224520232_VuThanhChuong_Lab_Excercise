import * as fs from "node:fs/promises";
import * as path from "node:path";

export interface AuditFinding {
  file: string;
  rule: string;
  detail: string;
}

const SECRET_PATTERNS: Array<{ rule: string; regex: RegExp }> = [
  { rule: "aws-access-key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { rule: "private-key", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { rule: "dead-heroku-url", regex: /https?:\/\/[a-z0-9-]+\.herokuapp\.com/i },
  { rule: "hardcoded-secret", regex: /(?:SECRET|API_KEY|TOKEN)\s*[:=]\s*["'][A-Za-z0-9_\-]{12,}["']/ },
];

const WCAG_PATTERNS: Array<{ rule: string; regex: RegExp }> = [
  { rule: "clickable-div", regex: /<div\b[^>]*\bonClick\s*=/ },
  { rule: "obsolete-center-tag", regex: /<center\b/i },
  { rule: "legacy-reactdom-render", regex: /\bReactDOM\.render\s*\(/ },
];

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full)));
    } else if (/\.(ts|tsx|js|jsx|env)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

export async function scanEnvLeaks(dir: string): Promise<AuditFinding[]> {
  const files = await collectFiles(dir);
  const findings: AuditFinding[] = [];
  for (const file of files) {
    if (path.basename(file) === ".env") {
      findings.push({ file, rule: "raw-dotenv-file", detail: "Unignored .env file present in scan path" });
      continue;
    }
    const content = await fs.readFile(file, "utf8");
    for (const { rule, regex } of SECRET_PATTERNS) {
      if (regex.test(content)) {
        findings.push({ file, rule, detail: `Matched ${rule}` });
      }
    }
  }
  return findings;
}

export async function scanWcagButtons(dir: string): Promise<AuditFinding[]> {
  const files = await collectFiles(dir);
  const findings: AuditFinding[] = [];
  for (const file of files) {
    if (!/\.(tsx|jsx)$/i.test(file)) continue;
    const content = await fs.readFile(file, "utf8");
    for (const { rule, regex } of WCAG_PATTERNS) {
      if (regex.test(content)) {
        findings.push({ file, rule, detail: `Matched ${rule}` });
      }
    }
  }
  return findings;
}

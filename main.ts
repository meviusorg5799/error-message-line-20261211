import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const entry = readFileSync(join(dir, "entry.txt"), "utf8").trim();

// Gate: one sentence, at most 25 words, 1-180 characters, not only whitespace,
// and a realistic deadpan error code up front (ERR_...).
const words = entry.split(/\s+/).filter(Boolean);
if (entry.trim().length === 0) {
  throw new Error("Entry must not be only whitespace");
}
if (entry.length > 180) {
  throw new Error(`Entry must be 1-180 characters, got ${entry.length}`);
}
if (words.length > 25) {
  throw new Error(`Entry must be at most 25 words, got ${words.length}`);
}
if (!/^ERR_[A-Z0-9_]+:/.test(entry)) {
  throw new Error("Entry must start with a realistic error code like ERR_...");
}
if ((entry.match(/\./g) ?? []).length !== 1 || !entry.endsWith(".")) {
  throw new Error("Entry must be exactly one sentence ending with a period");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
console.log(`Wrote entry (${words.length} words, ${entry.length} chars) to ${join(outDir, "entry.txt")}`);

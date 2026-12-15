import fs from "node:fs";
import path from "node:path";

/**
 * Aggregates runtime entry sources (`src/main.ts` and all extracted modules
 * under `src/game/`) so legacy source-invariant assertions keep working
 * across modular splits without hardcoding a single monolithic file path.
 */
export function readRuntimeSources(root: string): string {
  const parts = [fs.readFileSync(path.join(root, "src/main.ts"), "utf8")];
  const gameDir = path.join(root, "src/game");
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (entry.name.endsWith(".ts")) out.push(full);
    }
    return out;
  };
  if (fs.existsSync(gameDir)) {
    for (const file of walk(gameDir)) {
      parts.push(fs.readFileSync(file, "utf8"));
    }
  }
  return parts.join("\n");
}

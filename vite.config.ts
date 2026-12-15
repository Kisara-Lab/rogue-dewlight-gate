import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  resolve: {
    // Workspace packages are consumed from their TypeScript source.
    conditions: ["source", "module", "browser", "development|production"],
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (norm.includes("node_modules/phaser")) return "vendor-phaser";
          if (norm.includes("/src/i18n/")) return "locales";
          if (
            norm.includes("/src/content/skins/") ||
            norm.includes("/src/content/rigs.ts") ||
            norm.includes("/src/content/skin-registry.ts") ||
            norm.includes("/src/content/civic-")
          ) {
            return "content-skins";
          }
          if (norm.includes("/src/codex") || norm.includes("/src/content/codex-lore")) {
            return "codex";
          }
          if (norm.includes("/src/town/")) return "town";
          if (
            norm.includes("/src/state.ts") ||
            norm.includes("/src/boons.ts") ||
            norm.includes("/src/level.ts") ||
            norm.includes("/src/bgm.ts") ||
            norm.includes("/src/sfx.ts") ||
            norm.includes("/src/dialogue.ts") ||
            norm.includes("/src/elven-gate.ts") ||
            norm.includes("/src/princess-portrait.ts") ||
            norm.includes("/src/ui-icons.ts") ||
            norm.includes("/src/content/bosses.ts") ||
            norm.includes("/src/content/creatures.ts") ||
            norm.includes("/src/content/elites.ts") ||
            norm.includes("/src/content/skills.ts") ||
            norm.includes("/src/content/moon-deer-cutscene")
          ) {
            return "game-core";
          }
        },
      },
    },
  },
  server: {
    watch: {
      ignored: [
        "**/artifacts/**",
        "**/test-results/**",
        "**/playwright-report/**",
      ],
    },
  },
});

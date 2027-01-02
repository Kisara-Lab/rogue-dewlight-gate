import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (norm.includes("node_modules/pinyin-pro/")) return "vendor-pinyin";
          if (norm.includes("node_modules/phaser")) return "vendor-phaser";
          // Locale detection must work if the game or its text catalog fails to load.
          if (norm.endsWith("/src/i18n/types.ts")) return "locale-settings";
          // Both the locale catalog and plain Chinese prose read the glossary
          // during module initialization. Keep it below both in the import graph.
          if (norm.endsWith("/src/i18n/glossary.ts")) return "locale-glossary";
          if (norm.includes("/src/i18n/locales/ang/") || norm.includes("/src/i18n/locales/sivi/")) {
            return "locales-ang-sivi";
          }
          if (norm.includes("/src/i18n/locales/ja-Kana/") || norm.includes("/src/i18n/locales/ja-JP/")) return "locales-ja";
          if (norm.includes("/src/i18n/locales/plain/")) return "locales-plain";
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

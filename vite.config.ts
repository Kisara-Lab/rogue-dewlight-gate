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
          if (id.includes("node_modules/phaser")) return "vendor-phaser";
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

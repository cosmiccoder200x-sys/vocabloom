import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        panel: "panel.html",
        popup: "popup.html",
        worker: "src/worker.ts",
      },
      output: { entryFileNames: "[name].js" },
    },
  },
});

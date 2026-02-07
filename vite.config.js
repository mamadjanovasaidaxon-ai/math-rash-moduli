import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "src/pages/index.html"),
        test: resolve(__dirname, "src/pages/test.html"),
        result: resolve(__dirname, "src/pages/result.html")
      }
    }
  }
});

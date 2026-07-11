import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@breathing-ui\/react$/,
        replacement: path.resolve(dirname, "../../packages/breathing-ui/src/index.ts"),
      },
      {
        find: /^@breathing-ui\/react\//,
        replacement: path.resolve(dirname, "../../packages/breathing-ui/src") + "/",
      },
    ],
  },
});

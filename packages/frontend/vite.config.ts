import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  envDir: "..",
  resolve: {
    alias: {
      src: fileURLToPath(new URL("./src", import.meta.url)),
      "citizen-assets": fileURLToPath(new URL("../citizen-assets/40c3-creator", import.meta.url)),
    },
  },
});

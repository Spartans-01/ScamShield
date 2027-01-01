import { defineConfig } from "vite";
import { website } from "./site/plugin";

export default defineConfig({
  appType: "mpa",
  plugins: [website()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
  },
});

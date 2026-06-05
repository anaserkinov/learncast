import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  // Production-only settings
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@lib": path.resolve(__dirname, "./src/lib"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false, // Turn off sourcemaps for prod
    minify: "esbuild",
  }
});
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitLab Pages serves from /<repo-name>/ by default
  // Change this to match your GitLab repo name
  base: "/agentic-ai-learning/",
  build: {
    outDir: "public",
    emptyOutDir: true,
  },
  server: {
    // Proxy API calls to your Cloudflare Worker during local dev
    proxy: {
      "/api/chat": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
  },
});

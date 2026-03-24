import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "/moneyy-wallet/",
  plugins: [react(), tailwindcss(), nodePolyfills()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    origin: "https://204.168.180.165",
    hmr: {
      protocol: "wss",
      host: "204.168.180.165",
      clientPort: 443,
      path: "/moneyy-wallet/",
    },
  },
  build: {
    outDir: "build",
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Heritage Platform",
        short_name: "Heritage",
        start_url: "/",
        display: "standalone",
        background_color: "#f6f1e8",
        theme_color: "#0b3a37",
        icons: []
      }
    })
  ],
  server: {
    host: true,
    port: 5173
  }
});

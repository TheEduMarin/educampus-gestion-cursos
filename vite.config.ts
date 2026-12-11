import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo el frontend corre en 5173 y la API (Express) en 3001.
// El proxy hace que /api funcione igual en local y en Vercel.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});

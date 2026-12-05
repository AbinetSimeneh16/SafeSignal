import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Lets a phone on the same Wi-Fi open the site at http://<this computer's IP>:5173
    host: true,
    // Requests from the phone to /api are passed to Django on this computer
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});

import { defineConfig } from "vite";

const server = {
  host: "127.0.0.1",
  port: 5173,
  strictPort: true,
  proxy: {
    "^/(api|health|buildings|rooms|room-types|beds|utility-rates|utility-readings|maintenance-requests)(?:/|\\?|$)":
      {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
  },
};
export default defineConfig({ server, preview: server });

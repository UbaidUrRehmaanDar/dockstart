import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // loadEnv also reads .env, .env.local, and .env.[mode] files. Real process
  // environment variables (as set by Docker Compose) take precedence.
  const env = loadEnv(mode, process.cwd(), "");

  // Inside Docker Compose the API is reachable at http://backend:8080.
  // Outside Docker it defaults to the locally running backend.
  const proxyTarget =
    process.env.VITE_API_PROXY_TARGET ||
    env.VITE_API_PROXY_TARGET ||
    "http://localhost:8080";

  const usePolling =
    (process.env.VITE_USE_POLLING || env.VITE_USE_POLLING) === "true";

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
      watch: usePolling ? { usePolling: true } : undefined,
    },
  };
});

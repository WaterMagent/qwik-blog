import { fileURLToPath } from "node:url";
import { netlifyEdgeAdapter } from "@builder.io/qwik-city/adapters/netlify-edge/vite";
import { extendConfig } from "@builder.io/qwik-city/vite";
import baseConfig from "../../vite.config";

const processShim = fileURLToPath(
  new URL("./process-shim.ts", import.meta.url),
);

export default extendConfig(baseConfig, () => {
  return {
    resolve: {
      alias: {
        process: processShim,
      },
    },
    ssr: {
      resolve: {
        conditions: [
          "module",
          "webworker",
          "worker",
          "browser",
          "development|production",
        ],
      },
    },
    build: {
      ssr: true,
      rollupOptions: {
        input: ["src/entry.netlify-edge.tsx", "@qwik-city-plan"],
      },
      outDir: ".netlify/edge-functions/entry.netlify-edge",
    },
    plugins: [netlifyEdgeAdapter()],
  };
});

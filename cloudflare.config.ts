import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "9b9801690d4db2d949ef43c4c012290e",
  worker: {
    name: "site-soul-co",
    entrypoint: "./src/cloudflare.ts",
    compatibilityDate: "2026-11-30",
    workersDev: true,
    env: {
      DB: bindings.d1({ id: "39792e87-b560-45a0-91bb-3101ca46ea4e", name: "soul-co-catalogo" }),
    },
    observability: { enabled: true, traces: { enabled: true } },
  },
});

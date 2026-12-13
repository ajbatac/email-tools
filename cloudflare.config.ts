import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "email-tools",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-13",
    domains: ["tools.emailsig.website"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv(),
      SPAM_REPORTS_KV: bindings.kv(),
      TEMP_MAIL_KV: bindings.kv(),
    },
  }),
});

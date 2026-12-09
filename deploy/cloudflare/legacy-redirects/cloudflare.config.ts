import { defineConfig } from "cf/config";

const targets = {
  sortie: { name: "sortie-gmac-io", domains: ["sortie.gmac.io", "www.sortey.app"] },
  trip: { name: "trip-gmac-io", domains: ["trip.gmac.io"] },
};

export default defineConfig(({ mode }) => {
  if (mode !== "sortie" && mode !== "trip") {
    throw new Error("Select --mode sortie or --mode trip for the legacy redirect Worker");
  }

  return {
    worker: {
      ...targets[mode],
      compatibilityDate: "2026-04-15",
      entrypoint: "worker.js",
      workersDev: false,
      observability: { enabled: true },
    },
  };
});

// Regenerate the redirect routes in staticwebapp.config.json from
// next.config.mjs redirects() so production (Azure Static Web Apps) serves
// the same 301s that `next dev` serves. With output:'export' the config
// redirects are inert at runtime, so next.config.mjs is the single source
// of truth and this script keeps the deploy artefact in parity. Non-redirect
// routes (header rules, /t/data/*) and all other top-level keys are kept.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const swaPath = "public/staticwebapp.config.json";
const { default: nextConfig } = await import("../next.config.mjs");

const redirects = await nextConfig.redirects();
const config = JSON.parse(readFileSync(swaPath, "utf8"));

const otherRoutes = (config.routes || []).filter((r) => !r.redirect && !r.statusCode);
// trailingSlash:"auto" matches the path with or without a slash, so routes
// are emitted without one. Next's /:path* wildcards map to SWA's /*, and
// non-redirect routes stay first so /t/data/* wins over /t/*.
const redirectRoutes = redirects.map(({ source, destination, permanent }) => ({
  route: source.replace(/\/:path\*$/, "/*").replace(/\/$/, ""),
  redirect: destination,
  statusCode: permanent ? 301 : 302,
}));

config.routes = [...otherRoutes, ...redirectRoutes];
// Azure Static Web Apps rejects a staticwebapp.config.json over 20 KB, and
// the deploy then fails. Pretty-printing every route over 5 lines made the
// file too big. So we write one route per line, and keep the other keys
// pretty-printed. This keeps the file small and the diffs readable.
const SWA_CONFIG_LIMIT = 20 * 1024;
const formatConfig = (cfg) => {
  const parts = Object.entries(cfg).map(([key, value]) => {
    if (key === "routes") {
      const lines = value.map((route) => "    " + JSON.stringify(route));
      return `  "routes": [\n${lines.join(",\n")}\n  ]`;
    }
    return `  ${JSON.stringify(key)}: ` + JSON.stringify(value, null, 2).replace(/\n/g, "\n  ");
  });
  return "{\n" + parts.join(",\n") + "\n}\n";
};
const json = formatConfig(config);
const size = Buffer.byteLength(json, "utf8");
if (size > SWA_CONFIG_LIMIT) {
  console.error(
    `sync-swa-redirects: ${swaPath} is ${size} bytes. Azure Static Web Apps allows at most ${SWA_CONFIG_LIMIT} bytes, so the deploy would fail. Remove or merge redirects (use wildcards) before you continue.`
  );
  process.exit(1);
}
const previous = readFileSync(swaPath, "utf8");
writeFileSync(swaPath, json);
// postbuild placement means out/ already exists; keep the exported copy in
// sync without requiring a re-export.
if (existsSync("out")) writeFileSync("out/staticwebapp.config.json", json);
console.log(
  `sync-swa-redirects: ${redirectRoutes.length} redirects, ${size} of ${SWA_CONFIG_LIMIT} bytes${previous === json ? " (unchanged)" : ""}`
);

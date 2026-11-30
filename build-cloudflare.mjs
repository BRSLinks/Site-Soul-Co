import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
import { loadAndParseConfig } from "@cloudflare/config";
import { getWorkerAssetsDir, getWorkerBundleDir, writeRootConfig, writeWorkerConfig, readBuildOutput } from "@cloudflare/build-output-utils";

// Keep the original Sites build available, then package Cloudflare static assets.
await import("./build.mjs");
const root = process.cwd();
const context = { isPreview: false, mode: "production" };
const { result } = await loadAndParseConfig(path.join(root, "cloudflare.config.ts"), context);
if (!result.success) throw result.error;
const { worker, containers, ...settings } = result.data;
const assetDir = getWorkerAssetsDir(root);
for (const [url, asset] of Object.entries(JSON.parse(await fs.readFile(".generated/assets.json", "utf8")))) {
  const file = path.join(assetDir, url.slice(1));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(asset.data, "base64"));
}
await fs.mkdir(getWorkerBundleDir(root), { recursive: true });
await build({
  entryPoints: ["src/cloudflare.ts"],
  outfile: path.join(getWorkerBundleDir(root), "index.js"),
  bundle: true, minify: true, platform: "browser", format: "esm",
  plugins: [{ name: "external-static-assets", setup(builder) {
    builder.onLoad({ filter: /[\\/]\.generated[\\/]assets\.json$/ }, () => ({ contents: "{}", loader: "json" }));
  } }],
});
await writeRootConfig(root, settings, context);
await writeWorkerConfig({ root, config: worker, manifest: {
  type: "complete", mainModule: "index.js", modules: { "index.js": { type: "esm" } },
} });
await readBuildOutput(root);
console.log("Cloudflare: Worker e arquivos estáticos prontos.");

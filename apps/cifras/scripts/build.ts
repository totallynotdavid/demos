import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { ui } from "@risinghq/ui/vite";
import { build, createServer } from "vite";

import { loadEvents } from "../src/data/load.ts";

const root = resolve(import.meta.dirname, "..");
const { values } = parseArgs({
  options: { out: { type: "string", default: join(root, "dist") } },
});
const out = resolve(values.out);

await rm(out, { recursive: true, force: true });
await build({
  root,
  configFile: false,
  logLevel: "warn",
  // The pages render after the sheet, so the plugin reads their templates.
  plugins: [ui({ content: ["src/**/*.{ts,tsx}"] })],
  build: {
    outDir: out,
    emptyOutDir: true,
    manifest: true,
    rollupOptions: { input: join(root, "src/site.css") },
  },
});
const manifest = JSON.parse(
  await readFile(join(out, ".vite/manifest.json"), "utf8"),
) as Record<string, { file: string; assets?: string[] }>;
const entry = manifest["src/site.css"];
if (!entry)
  throw new Error("the stylesheet is missing from the build manifest");
// The upright serif and the mono render on every first screen; the italic sets
// only section headings and emphasis further down, so it loads when used.
const fonts = (entry.assets ?? [])
  .filter((file) => file.endsWith(".woff2") && !file.includes("italic"))
  .map((file) => `/${file}`);
if (fonts.length !== 2)
  throw new Error(`expected 2 fonts to preload, found ${fonts.join(", ")}`);
await rm(join(out, ".vite"), { recursive: true });

const server = await createServer({
  root,
  appType: "custom",
  logLevel: "warn",
  server: { middlewareMode: true },
});
try {
  const { renderSite } = (await server.ssrLoadModule(
    "/src/render.tsx",
  )) as typeof import("../src/render.tsx");
  const files = renderSite(loadEvents(), {
    stylesheet: `/${entry.file}`,
    fonts,
  });
  for (const [path, content] of Object.entries(files)) {
    const target = join(out, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  console.log(
    `wrote ${Object.keys(files).length} files and ${entry.file} to ${out}`,
  );
} finally {
  await server.close();
}

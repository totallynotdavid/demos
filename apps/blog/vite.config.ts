import path from "node:path";

import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { mdsvex } from "mdsvex";
import { defineConfig } from "vite";

const isDev = process.argv.includes("dev");

export default defineConfig({
  plugins: [
    // The posts use curly quotes and dashes, which mdsvex leaves off by default.
    // No highlighting theme is loaded, so code blocks render as plain text.
    mdsvex({
      extensions: [".md", ".svx"],
      smart_punctuation: true,
      highlight: false,
    }),
    sveltekit({
      adapter: adapter(),
      extensions: [".svelte", ".md", ".svx"],
      preprocess: vitePreprocess(),
      inspector: isDev
        ? {
            toggleKeyCombo: "control-shift",
            holdMode: true,
            showToggleButton: "always",
          }
        : false,
    }),
  ],
  resolve: {
    alias: {
      $lib: path.resolve(import.meta.dirname, "src/lib"),
    },
  },
});

import solid from "@solidjs/vite-plugin";
import { createServer } from "vite";

const input = await new Response(Bun.stdin.stream()).json();
const server = await createServer({
  logLevel: "silent",
  plugins: [solid()],
});
try {
  const mod = await server.ssrLoadModule("/src/pages/TemporadaPage.tsx");
  const { renderToString } = await server.ssrLoadModule("@solidjs/web");
  process.stdout.write(renderToString(() => mod.TemporadaPage(input)));
} finally {
  await server.close();
}

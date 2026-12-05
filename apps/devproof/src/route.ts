export type Route =
  | { page: "home" }
  | { page: "challenge"; id: string }
  | { page: "proof"; payload: string }
  | { page: "missing" };

// Routes live in the hash so that a proof never reaches a server and any static
// host can serve the app.
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, "");
  if (!path) return { page: "home" };
  const [, kind, value] = /^(c|proof)\/([\w-]+)$/.exec(path) ?? [];
  if (kind === "c") return { page: "challenge", id: value };
  if (kind === "proof") return { page: "proof", payload: value };
  return { page: "missing" };
}

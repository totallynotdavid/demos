/**
 * Source of the two scripts that isolate submitted code. They run from strings,
 * so they cannot use imports or anything outside their own text.
 */

export type Job = {
  code: string;
  entry: string;
  args: unknown[][];
  token: string;
};

// Everything the harness needs after the submitted code has run is captured
// first, because that code shares the worker's globals and may replace them.
// `token` lives only in this closure, so the code cannot forge a message.
export const workerSource = `
onmessage = async ({ data: { code, entry, args, token } }) => {
  const send = self.postMessage.bind(self);
  const stringify = JSON.stringify;
  const clone = self.structuredClone.bind(self);
  const finite = (key, value) => {
    if (typeof value === "number" && !Number.isFinite(value)) throw new Error("Returned " + value + ".");
    return value;
  };
  let fn;
  try {
    fn = new Function(code + "\\n;return typeof " + entry + " === 'function' ? " + entry + " : undefined;")();
  } catch (error) {
    send({ token, type: "fatal", error: String(error) });
    return;
  }
  if (!fn) {
    send({ token, type: "fatal", error: "Define a function named " + entry + "." });
    return;
  }
  for (let index = 0; index < args.length; index++) {
    try {
      const input = clone(args[index]);
      send({ token, type: "case", index, output: stringify(await fn(...input), finite) });
    } catch (error) {
      send({ token, type: "case", index, error: String(error) });
    }
  }
};
`;

// The frame is sandboxed without `allow-same-origin`, so it has an opaque origin
// with no access to the page's storage. The policy blocks every network request,
// and the worker inherits it.
export const frameDocument = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
addEventListener("message", ({ source, data }) => {
  if (source !== parent) return;
  const fail = (error) => parent.postMessage({ token: data.job.token, type: "fatal", error }, "*");
  try {
    const worker = new Worker(URL.createObjectURL(new Blob([data.worker], { type: "text/javascript" })));
    worker.onmessage = (event) => parent.postMessage(event.data, "*");
    worker.onerror = (event) => fail(event.message || "The code could not be run.");
    worker.postMessage(data.job);
  } catch (error) {
    fail(String(error));
  }
});
</script>`;

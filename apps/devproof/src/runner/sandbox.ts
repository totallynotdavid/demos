import type { Challenge } from "../challenges/types.ts";
import { createRun, type CaseResult } from "../grade.ts";
import { frameDocument, type Job, workerSource } from "./frame.ts";

export const TIME_LIMIT_MS = 5000;

/**
 * Runs `code` against the challenge's cases in a throwaway sandboxed frame.
 * Removing the frame ends its worker, which is how a stuck run is stopped.
 */
export function runInSandbox(
  code: string,
  challenge: Challenge,
  signal?: AbortSignal,
): Promise<CaseResult[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);

    const token = crypto.randomUUID();
    const run = createRun(challenge.cases, token);
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.hidden = true;
    frame.srcdoc = frameDocument;

    const close = () => {
      clearTimeout(timer);
      removeEventListener("message", onMessage);
      signal?.removeEventListener("abort", onAbort);
      frame.remove();
    };
    const finish = (stopped?: string) => {
      close();
      resolve(run.results(stopped));
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      if (run.receive(event.data)) finish();
    };
    const onAbort = () => {
      close();
      reject(signal?.reason);
    };
    const timer = setTimeout(
      () => finish(`Timed out after ${TIME_LIMIT_MS / 1000} seconds.`),
      TIME_LIMIT_MS,
    );

    addEventListener("message", onMessage);
    signal?.addEventListener("abort", onAbort);
    frame.addEventListener("load", () => {
      const job: Job = {
        code,
        entry: challenge.entry,
        args: challenge.cases.map((item) => item.args),
        token,
      };
      // An opaque origin cannot be named as a target, hence "*".
      frame.contentWindow?.postMessage({ worker: workerSource, job }, "*");
    });
    document.body.append(frame);
  });
}

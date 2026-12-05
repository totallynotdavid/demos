import type { Challenge } from "../src/challenges/types.ts";
import { type CaseResult, createRun } from "../src/grade.ts";
import { workerSource } from "../src/runner/frame.ts";

/** Runs code in the app's real worker script, without the browser's frame. */
export function runInWorker(
  code: string,
  challenge: Challenge,
  limit = 2000,
): Promise<CaseResult[]> {
  const token = "test-token";
  const run = createRun(challenge.cases, token);
  const url = URL.createObjectURL(
    new Blob([workerSource], { type: "text/javascript" }),
  );
  const worker = new Worker(url);
  return new Promise((resolve) => {
    const finish = (stopped?: string) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(run.results(stopped));
    };
    const timer = setTimeout(() => finish("Timed out."), limit);
    worker.onmessage = (event) => {
      if (run.receive(event.data)) finish();
    };
    worker.postMessage({
      code,
      entry: challenge.entry,
      args: challenge.cases.map((item) => item.args),
      token,
    });
  });
}

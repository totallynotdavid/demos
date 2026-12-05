import type { Case } from "./challenges/types.ts";

export type CaseResult =
  | { status: "pass"; actual: string }
  | { status: "fail"; actual: string }
  | { status: "error"; error: string }
  | { status: "not-run" };

/** A message from the worker. `token` proves the harness sent it, not the code under test. */
export type WorkerMessage = { token: string } & (
  | { type: "case"; index: number; output?: string; error?: string }
  | { type: "fatal"; error: string }
);

/**
 * Collects the messages of one run and judges them. The expected values stay on
 * this side of the sandbox; the worker only reports what the code returned.
 */
export function createRun(cases: Case[], token: string) {
  const results: (CaseResult | undefined)[] = cases.map(() => undefined);
  let fatal: string | undefined;
  const done = () => fatal !== undefined || results.every(Boolean);

  return {
    /** Returns true once nothing more is expected. */
    receive(message: unknown): boolean {
      if (!isWorkerMessage(message) || message.token !== token) return done();
      if (message.type === "fatal") fatal ??= message.error;
      else if (message.index in cases)
        results[message.index] ??= judge(cases[message.index], message);
      return done();
    },
    /** Results for every case. `stopped` explains the first case left unanswered. */
    results(stopped = "No result."): CaseResult[] {
      let reason: string | undefined = fatal ?? stopped;
      return results.map((result) => {
        if (result) return result;
        if (reason === undefined) return { status: "not-run" };
        const error = reason;
        reason = undefined;
        return { status: "error", error };
      });
    },
  };
}

export function passed(results: CaseResult[]): boolean {
  return (
    results.length > 0 && results.every((result) => result.status === "pass")
  );
}

function judge(
  { expected }: Case,
  message: { output?: string; error?: string },
): CaseResult {
  if (message.error !== undefined)
    return { status: "error", error: message.error };
  if (message.output === undefined)
    return { status: "fail", actual: "undefined" };
  let value: unknown;
  try {
    value = JSON.parse(message.output);
  } catch {
    return { status: "error", error: "The result could not be read." };
  }
  const status = equal(value, expected) ? "pass" : "fail";
  return { status, actual: message.output };
}

/** Deep equality of JSON values. Object key order does not matter. */
export function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!isObject(a) || !isObject(b)) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && equal(a[key], b[key]))
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isWorkerMessage(value: unknown): value is WorkerMessage {
  if (!isObject(value) || typeof value.token !== "string") return false;
  const optionalText = (field: unknown) =>
    field === undefined || typeof field === "string";
  if (value.type === "fatal") return typeof value.error === "string";
  return (
    value.type === "case" &&
    Number.isInteger(value.index) &&
    optionalText(value.output) &&
    optionalText(value.error)
  );
}

import type { Challenge } from "../challenges/types.ts";
import type { CaseResult } from "../grade.ts";
import { passed } from "../grade.ts";
import { formatCall, formatValue } from "./format.ts";

const LABEL: Record<CaseResult["status"], string> = {
  pass: "pass",
  fail: "fail",
  error: "error",
  "not-run": "not run",
};

export function Results({
  challenge,
  results,
}: {
  challenge: Challenge;
  results: CaseResult[];
}) {
  const count = results.filter((result) => result.status === "pass").length;
  return (
    <section aria-label="Results">
      <p
        role="status"
        className={passed(results) ? "text-neon" : "text-destructive"}
      >
        {count} of {results.length} cases passed
      </p>
      <ol className="mt-2 space-y-2">
        {results.map((result, index) => {
          const { args, expected } = challenge.cases[index];
          return (
            <li key={JSON.stringify(args)} className="card text-sm">
              <span
                className={
                  result.status === "pass" ? "text-neon" : "text-destructive"
                }
              >
                [{LABEL[result.status]}]
              </span>{" "}
              <code className="break-all">
                {formatCall(challenge.entry, args)}
              </code>
              {result.status === "fail" && (
                <p className="text-muted-foreground mt-1 break-all">
                  expected {formatValue(expected)}, got {result.actual}
                </p>
              )}
              {result.status === "error" && (
                <p className="text-muted-foreground mt-1 break-all">
                  {result.error}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

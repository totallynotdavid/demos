import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import type { Challenge } from "../challenges/types.ts";
import { formatCall, formatValue } from "../components/format.ts";
import { Prose } from "../components/Prose.tsx";
import { Results } from "../components/Results.tsx";
import { type CaseResult, passed } from "../grade.ts";
import type { Progress } from "../progress.ts";
import { MAX_CODE } from "../proof.ts";
import { runInSandbox } from "../runner/sandbox.ts";
import { Share } from "./Share.tsx";

const EXAMPLES = 2;

export function ChallengePage({
  challenge,
  progress,
  onProgress,
}: {
  challenge: Challenge;
  progress: Progress;
  onProgress: (update: (previous: Progress) => Progress) => void;
}) {
  const code = progress.drafts[challenge.id] ?? challenge.starter;
  const solution = progress.solved[challenge.id];
  const [results, setResults] = useState<CaseResult[]>();
  const [running, setRunning] = useState(false);
  const run = useRef<AbortController>(undefined);
  useEffect(() => () => run.current?.abort(), []);

  const setCode = (value: string) =>
    onProgress((previous) => ({
      ...previous,
      drafts: { ...previous.drafts, [challenge.id]: value },
    }));

  async function submit() {
    if (running) return;
    const controller = new AbortController();
    run.current = controller;
    setRunning(true);
    setResults(undefined);
    try {
      const outcome = await runInSandbox(code, challenge, controller.signal);
      setResults(outcome);
      setRunning(false);
      if (passed(outcome))
        onProgress((previous) => ({
          ...previous,
          solved: { ...previous.solved, [challenge.id]: code },
        }));
    } catch (error) {
      if (!controller.signal.aborted) throw error;
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <a href="#/" className="link text-sm">
          ← all challenges
        </a>
        <h1 className="mt-3 text-2xl font-bold">{challenge.title}</h1>
        <p className="text-muted-foreground text-sm">{challenge.level}</p>
      </div>
      <Prose text={challenge.prompt} />
      <ul className="card space-y-1 text-sm">
        {challenge.cases.slice(0, EXAMPLES).map(({ args, expected }) => (
          <li key={JSON.stringify(args)} className="break-all">
            <code>
              {formatCall(challenge.entry, args)} → {formatValue(expected)}
            </code>
          </li>
        ))}
      </ul>
      <div>
        <label htmlFor="code" className="text-muted-foreground text-sm">
          Your JavaScript. Ctrl or ⌘ + Enter runs it.
        </label>
        <textarea
          id="code"
          className="field mt-1 h-72 resize-y"
          value={code}
          maxLength={MAX_CODE}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className="mt-2 flex gap-3">
          <button
            type="button"
            className="button"
            disabled={running}
            onClick={() => void submit()}
          >
            {running ? "Running…" : `Run ${challenge.cases.length} cases`}
          </button>
          <button
            type="button"
            className="link text-sm"
            onClick={() => {
              setCode(challenge.starter);
              setResults(undefined);
            }}
          >
            Reset code
          </button>
        </div>
      </div>
      {results && <Results challenge={challenge} results={results} />}
      {solution !== undefined && (
        <Share
          key={solution}
          challenge={challenge.id}
          code={solution}
          name={progress.name}
          onName={(name) => onProgress((previous) => ({ ...previous, name }))}
        />
      )}
    </div>
  );
}

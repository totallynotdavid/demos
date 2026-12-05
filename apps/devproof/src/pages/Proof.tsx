import { useEffect, useState } from "react";

import { findChallenge } from "../challenges/index.ts";
import type { Challenge } from "../challenges/types.ts";
import { Prose } from "../components/Prose.tsx";
import { Results } from "../components/Results.tsx";
import type { CaseResult } from "../grade.ts";
import { decodeProof, type Proof } from "../proof.ts";
import { runInSandbox } from "../runner/sandbox.ts";

type State =
  | { status: "reading" }
  | { status: "invalid"; error: string }
  | {
      status: "read";
      proof: Proof;
      challenge: Challenge;
      results?: CaseResult[];
    };

/** Opens a proof link and runs its code again, here. */
export function ProofPage({ payload }: { payload: string }) {
  const [state, setState] = useState<State>({ status: "reading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function verify() {
      const proof = await decodeProof(payload);
      const challenge = findChallenge(proof.challenge);
      if (!challenge) throw new Error("This challenge no longer exists.");
      signal.throwIfAborted();
      setState({ status: "read", proof, challenge });
      const results = await runInSandbox(proof.code, challenge, signal);
      setState({ status: "read", proof, challenge, results });
    }
    verify().catch((error: unknown) => {
      if (signal.aborted) return;
      const message = error instanceof Error ? error.message : String(error);
      setState({ status: "invalid", error: message });
    });
    return () => controller.abort();
  }, [payload]);

  if (state.status === "reading")
    return <p role="status">Reading the proof…</p>;
  if (state.status === "invalid")
    return (
      <p role="alert" className="text-destructive">
        {state.error}
      </p>
    );

  const { proof, challenge, results } = state;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-muted-foreground text-sm">Proof from</p>
        <h1 className="text-2xl font-bold break-words">{proof.name}</h1>
        <p className="mt-1">
          {challenge.title}{" "}
          <span className="text-muted-foreground">({challenge.level})</span>
        </p>
      </div>
      <p className="card text-muted-foreground text-sm leading-relaxed">
        Your browser runs this code against the challenge&apos;s{" "}
        {challenge.cases.length} cases now. A pass means the code produces the
        expected outputs. It does not show who wrote it, and the name is
        whatever the author typed.
      </p>
      <Prose text={challenge.prompt} />
      <pre className="card overflow-x-auto text-sm">
        <code>{proof.code}</code>
      </pre>
      {results ? (
        <Results challenge={challenge} results={results} />
      ) : (
        <p role="status">Running…</p>
      )}
      <a className="link" href={`#/c/${challenge.id}`}>
        Try this challenge
      </a>
    </div>
  );
}

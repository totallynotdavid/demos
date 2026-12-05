import { type FormEvent, useState } from "react";

import { encodeProof, MAX_NAME } from "../proof.ts";

/** Builds the link for a solution that passed. */
export function Share({
  challenge,
  code,
  name,
  onName,
}: {
  challenge: string;
  code: string;
  name: string;
  onName: (name: string) => void;
}) {
  const [link, setLink] = useState<string>();
  const [note, setNote] = useState("");

  async function create(event: FormEvent) {
    event.preventDefault();
    setNote("");
    try {
      const payload = await encodeProof({ challenge, name, code });
      setLink(`${location.origin}${location.pathname}#/proof/${payload}`);
    } catch (error) {
      setNote(error instanceof Error ? error.message : String(error));
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied.");
    } catch {
      setNote("Copy the link by hand.");
    }
  }

  return (
    <form className="card space-y-3" onSubmit={create}>
      <h2 className="font-bold">Share the solution that passed</h2>
      <label className="text-muted-foreground block text-sm">
        Your name, as the reader will see it
        <input
          className="field mt-1"
          value={name}
          required
          maxLength={MAX_NAME}
          onChange={(event) => {
            onName(event.target.value);
            setLink(undefined);
          }}
        />
      </label>
      <button type="submit" className="button">
        Create proof link
      </button>
      {link && (
        <div className="space-y-2">
          <input
            className="field"
            aria-label="Proof link"
            readOnly
            value={link}
            onFocus={(event) => event.target.select()}
          />
          <div className="flex gap-4 text-sm">
            <button type="button" className="link" onClick={() => copy(link)}>
              Copy link
            </button>
            <a className="link" href={link}>
              Open it
            </a>
          </div>
        </div>
      )}
      <p role="status" className="text-muted-foreground text-sm">
        {note}
      </p>
    </form>
  );
}

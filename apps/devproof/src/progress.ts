/** What this browser remembers. Records are keyed by challenge id. */
export type Progress = {
  drafts: Record<string, string>;
  /** The last code that passed every case. */
  solved: Record<string, string>;
  name: string;
};

const KEY = "devproof:v1";

export function parseProgress(text: string | null): Progress {
  let data: Partial<Record<keyof Progress, unknown>> = {};
  try {
    data = JSON.parse(text ?? "{}") ?? {};
  } catch {
    // Unreadable storage starts over.
  }
  return {
    drafts: textRecord(data.drafts),
    solved: textRecord(data.solved),
    name: typeof data.name === "string" ? data.name : "",
  };
}

// Storage throws when the browser blocks it. The app then works without memory.
export function loadProgress(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY));
  } catch {
    return parseProgress(null);
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Blocked or full storage.
  }
}

function textRecord(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

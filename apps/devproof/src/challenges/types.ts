export type Level = "junior" | "mid" | "senior";

export type Case = { args: unknown[]; expected: unknown };

export type Challenge = {
  id: string;
  title: string;
  level: Level;
  summary: string;
  prompt: string;
  /** Name of the function the submitted code must define. */
  entry: string;
  starter: string;
  cases: Case[];
};

export type Track = {
  id: string;
  title: string;
  goal: string;
  challenges: Challenge[];
};

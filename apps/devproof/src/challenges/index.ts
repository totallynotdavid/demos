import { internals } from "./internals.ts";
import { interview } from "./javascript.ts";
import type { Challenge, Track } from "./types.ts";
import { web3 } from "./web3.ts";

export const tracks: Track[] = [interview, internals, web3];

export const challenges: Challenge[] = tracks.flatMap(
  (track) => track.challenges,
);

export function findChallenge(id: string): Challenge | undefined {
  return challenges.find((challenge) => challenge.id === id);
}

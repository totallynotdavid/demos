import { tracks } from "../challenges/index.ts";
import type { Progress } from "../progress.ts";

export function Home({ progress }: { progress: Progress }) {
  return (
    <>
      <h1 className="text-2xl font-bold">Prove a skill with code that runs.</h1>
      <p className="text-muted-foreground mt-2 leading-relaxed">
        Solve a challenge in JavaScript. Your browser runs it against the test
        cases. A pass gives you a link that runs your code again for whoever
        opens it.
      </p>
      {tracks.map((track) => (
        <section key={track.id} className="mt-8">
          <h2 className="text-lg font-bold">{track.title}</h2>
          <p className="text-muted-foreground text-sm">Goal: {track.goal}</p>
          <ul className="mt-3 space-y-2">
            {track.challenges.map((challenge) => (
              <li key={challenge.id}>
                <a
                  href={`#/c/${challenge.id}`}
                  className="card hover:bg-surface-hover block"
                >
                  <span className="flex justify-between gap-4">
                    <span className="font-semibold">{challenge.title}</span>
                    <span className="shrink-0 text-sm">
                      {progress.solved[challenge.id] !== undefined && (
                        <span className="text-neon">solved · </span>
                      )}
                      <span className="text-muted-foreground">
                        {challenge.level}
                      </span>
                    </span>
                  </span>
                  <span className="text-muted-foreground mt-1 block text-sm">
                    {challenge.summary}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

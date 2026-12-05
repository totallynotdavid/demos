import { useEffect, useState, useSyncExternalStore } from "react";

import { findChallenge } from "./challenges/index.ts";
import { Header } from "./components/Header.tsx";
import { ChallengePage } from "./pages/Challenge.tsx";
import { Home } from "./pages/Home.tsx";
import { ProofPage } from "./pages/Proof.tsx";
import { loadProgress, type Progress, saveProgress } from "./progress.ts";
import { parseRoute } from "./route.ts";

function subscribe(onChange: () => void) {
  addEventListener("hashchange", onChange);
  return () => removeEventListener("hashchange", onChange);
}

export function App() {
  const route = parseRoute(
    useSyncExternalStore(subscribe, () => location.hash),
  );
  const [progress, setProgress] = useState<Progress>(loadProgress);
  useEffect(() => saveProgress(progress), [progress]);

  const challenge =
    route.page === "challenge" ? findChallenge(route.id) : undefined;

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 pb-16">
      <Header solved={Object.keys(progress.solved).filter(findChallenge)} />
      <main>
        {route.page === "home" ? (
          <Home progress={progress} />
        ) : route.page === "proof" ? (
          <ProofPage key={route.payload} payload={route.payload} />
        ) : challenge ? (
          <ChallengePage
            key={challenge.id}
            challenge={challenge}
            progress={progress}
            onProgress={setProgress}
          />
        ) : (
          <p>
            Nothing here.{" "}
            <a className="link" href="#/">
              Back to the challenges
            </a>
          </p>
        )}
      </main>
    </div>
  );
}

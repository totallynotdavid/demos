# devproof

Coding challenges in JavaScript that your browser really runs. Write a function,
run it against the test cases, and a pass gives you a link that carries your
code. Whoever opens the link runs the code again.

There is no backend, account or API key.

```sh
bun install
cd apps/devproof
bun run dev       # http://localhost:5173, also on your network
bun run test
bun run build     # build to dist/
```

## What a proof shows

A proof link holds the challenge id, a name and the solution, compressed into
the URL's fragment. The fragment is not sent to the server. Opening the link
runs the code against the challenge's current cases, so changing a challenge
changes what old links report.

A pass means the code produces the expected outputs. It does not show who wrote
it, the name is whatever the author typed, and the cases are public, so a
solution can be written to fit them.

## Running untrusted code

Opening a proof runs a stranger's code. It runs in a worker inside a hidden
frame with these limits ([`src/runner`](src/runner)):

- The frame has an opaque origin, so the code cannot reach the page or its
  storage.
- The frame's content security policy blocks network requests.
- A run that takes longer than five seconds is stopped by removing the frame.
- The worker only reports what the code returned. The page compares that with
  the expected values, and accepts only messages that carry the run's token,
  which the submitted code cannot read.

## Code

| Path                                 | Holds                                           |
| ------------------------------------ | ----------------------------------------------- |
| [`src/challenges`](src/challenges)   | The tracks, their prompts and test cases.       |
| [`src/runner`](src/runner)           | The sandbox frame and the worker.               |
| [`src/grade.ts`](src/grade.ts)       | Judging the worker's messages.                  |
| [`src/proof.ts`](src/proof.ts)       | Writing and reading proof links.                |
| [`src/progress.ts`](src/progress.ts) | Drafts, solutions and name in local storage.    |
| [`src/pages`](src/pages)             | One component per screen, and the share form.   |
| [`test`](test)                       | Tests, with a reference solution per challenge. |

## Add a challenge

Add an entry to a track in [`src/challenges`](src/challenges). The function
takes and returns JSON values. Add a reference solution to
[`test/solutions.ts`](test/solutions.ts); the tests require one that passes.

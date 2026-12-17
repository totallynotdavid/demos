# cifras

Figures for three public events, in Spanish, at https://demos-cifras.vercel.app.
An attendance event lists its acts, and each figure shows who estimated it and
links to the report. A season lists its matches, and every figure on the page is
derived from them. A box office event lists a film series' grosses, nominal and
in real terms. The events are León XIV's 2026 visit to Uruguay, Argentina and
Peru, the Liga 1 2026 and the Marvel Cinematic Universe.

Every event page offers its data as JSON and CSV. The data is frozen: Liga 1
stops at 10 November 2026 and the forecasts are the snapshots of 12 and 13
November 2026, never scored.

```sh
bun install
bun run dev
```

The manual is in [docs/readme.md](docs/readme.md). Solid renders every page at
build time; the stylesheet comes from `@risinghq/ui`.

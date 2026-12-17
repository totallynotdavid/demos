# Deployment

## Web demos

Each web demo is its own Vercel project with Root Directory `apps/<name>`.
Vercel installs with Bun from the root `bun.lock`, builds with the app's `build`
script and serves the result.

### Skipped builds

Vercel's built-in skipping of unaffected projects only recognises changes inside
the workspace definition (`apps/*`). A change outside it, such as `docs/`,
`readme.md`, `mise.toml` or `.oxlintrc.json`, counts as global and rebuilds
every project. Each app's `vercel.json` sets an `ignoreCommand` that overrides
the dashboard's Ignored Build Step:

```sh
git diff --quiet "${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}" HEAD -- . ../../bun.lock ../../package.json ../../tsconfig.base.json || exit 1
```

The command runs in the app's Root Directory. Exit 0 skips the build, exit 1
builds, and Vercel fails the deployment on any other code. An app builds only
when its own folder or an install or build input shared by all apps changed
since the last deployed commit. Those inputs are `bun.lock`, the root
`package.json` and `tsconfig.base.json`.

Vercel sets `VERCEL_GIT_PREVIOUS_SHA` to the last commit it deployed on the
branch, so a push of several commits is judged as a whole. Without it, the
command falls back to `HEAD^`, the commit before the latest one. If the base
commit is not in Vercel's shallow clone, `git diff` exits 128 and `|| exit 1`
turns that into a build.

| Apps                                                       | `build` writes | Served as                                                                             |
| ---------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------- |
| asistencia, calendario, devproof, postcard, starred-search | `dist/`        | static files at `/`                                                                   |
| cifras                                                     | `dist/`        | static files with `cleanUrls`, so `analisis/<slug>.html` serves at `/analisis/<slug>` |
| blog (SvelteKit with `@sveltejs/adapter-static`)           | `build/`       | on Vercel, `.vercel/output/static`                                                    |

`asistencia` also deploys `api/attendance.ts`, `api/form.ts` and
`api/register.ts` as serverless functions, and builds two pages: `/` and
`/panel/`. Set these environment variables on its project; the Vite dev server
reads the same names from `apps/asistencia/.env`.

| Variable        | Required | Value                                                |
| --------------- | -------- | ---------------------------------------------------- |
| `SHEET_URL`     | yes      | Address of the Form's linked Sheet                   |
| `FORM_URL`      | yes      | The Form's link (`viewform` or `forms.gle`)          |
| `DASHBOARD_KEY` | no       | When set, `/panel/` asks for it before showing names |

Setting up the Form and the Sheet is in the
[app readme](../apps/asistencia/readme.md#set-it-up).

### SvelteKit on Vercel

`adapter-static` detects Vercel through the `VERCEL` environment variable and
switches to zero-config mode. It then writes `.vercel/output` with a clean route
for each prerendered page, so `/blog/liminal-spaces` resolves without a trailing
slash. Any adapter option turns zero-config mode off, so `vite.config.ts` calls
`adapter()` with none.

To see the Vercel output locally:

```sh
cd apps/blog
VERCEL=1 bun run build
ls .vercel/output
```

## dokploy-status

`dokploy-status` is a Docker image built from the repository root, not a Vercel
project. See its [deployment guide](../apps/dokploy-status/docs/deployment.md).

## astra

`astra` is not a Vercel project. Its published demo is a Cloudflare Worker that
serves only static assets. See its [site guide](../apps/astra/docs/site.md).

## Not deployed

`caserita` is a server that runs on one machine and listens there only. See its
[readme](../apps/caserita/readme.md).

`cronbach-lab` produces local analysis outputs and has no deployment target.

# CLAUDE.md

Guidance for Claude Code (and developers) working in this repo. The README covers setup; this file covers the rules and gotchas.

## Project

Website for the Toronto Latvian Saturday School (TLBSS). SvelteKit 3 + Svelte 5, with content edited through [Sveltia CMS](https://sveltiacms.app) (Git-based, no database). Deployed on **Vercel** (`adapter-auto` in `vite.config.ts`, which picks up Vercel; don't swap adapters without discussing it).

- Site content and UI strings are in **Latvian** (`<html lang="lv">`). Code, comments, commit messages and CMS field labels/hints are in **English**.
- Node 22.17+ (`.npmrc` has `engine-strict=true`).

## Commands

```sh
npm run dev      # http://localhost:5173, CMS at /admin
npm run check    # svelte-kit sync + svelte-check (types)
npm run build    # production build
```

There is no test suite, linter or formatter. **Before committing, run `npm run check` and `npm run build`; both must pass.** Match the existing style by hand: tabs, single quotes, no trailing commas, semicolons.

## Architecture

- Every page is a JSON file in `src/content/pages/`, rendered by `src/routes/[[slug]]/`. `home.json` is `/`; `/home` redirects there.
- `src/lib/server/content.ts` loads all content with `import.meta.glob` at **build time**. A content change only goes live after a rebuild (Vercel rebuilds on each push).
- A page is a list of Page Builder blocks. `BlockRenderer.svelte` looks each block's `type` up in `src/lib/blocks/registry.ts`.
- Blocks that reference other content are resolved on the server in `resolveBlock()`. For example, the `calendar` block gets its school year from `src/content/calendars/` plus Toronto's "today".
- Site settings (nav, footer, logo) come from `src/content/settings/site.json` via `+layout.server.ts`.
- `/admin` redirects to `static/admin/index.html`, which loads Sveltia CMS from unpkg using `static/admin/config.yml`. Uploads go to `static/uploads/` and are served at `/uploads`.

### Adding or changing a block field

Four places must stay in sync:

1. `static/admin/config.yml`: the block under `blocks` → `types` (`name` = the block's `type`)
2. `src/lib/types.ts`: its interface, included in the `Block` union
3. `src/lib/blocks/<Name>.svelte`: props are the block's fields
4. `src/lib/blocks/registry.ts`: map the type to the component (TypeScript errors until every type is mapped)

Write CMS `label`/`hint` text for non-technical editors.

## Conventions

- Import from `src/lib` with the `#lib/...` alias (defined in `package.json` `imports`) and **include the `.ts` extension**, e.g. `import { hasLink } from '#lib/format.ts'`. Don't use `$lib`.
- Svelte 5 runes only (`$props`, `$derived`, `$state`); runes mode is forced in `vite.config.ts`. Use `$app/state`, not `$app/stores`.
- Each block owns its outer spacing and max-width (`--page-max`, `--page-gutter`, `--section-space`). Styles are scoped per component. Use the design tokens in `src/lib/styles/tokens.css`, not hard-coded colours or fonts.
- Optional CMS objects can arrive as `null` or with empty fields. Guard CTAs with `hasLink()` from `#lib/format.ts`, and treat every optional field as possibly missing.
- Sections that take an `anchor` render it as the `id`, so links like `/#kalendars` work.
- Dates are plain `YYYY-MM-DD` strings. Do the maths in UTC with the helpers in `src/lib/calendar.ts`, never with local-time `Date` methods. The school's timezone is `America/Toronto` (`torontoToday()`), computed on the server so SSR and hydration agree.
- Markdown (`renderMarkdown`) is not sanitised, since only trusted editors can write content. Don't render untrusted input with it.

## Content and the CMS

The CMS commits straight to `master` on `akenins/tlbss-sveltia`, as editors who sign in through Sveltia CMS Additions (a Cloudflare Worker configured in a separate repo).

- **The repo is public so that CMS commits deploy.** On Vercel's Hobby plan, commits to a private repo only deploy if authored by the account owner, and CMS commits carry a no-reply author email, so they were **Blocked** (deploy hooks too, so a hook or Action can't get around it). Don't suggest making the repo private. If CMS edits stop going live, check that it's still public. See README → Deploying.
- **Content belongs to the CMS.** Only edit `src/content/**` when a code change needs it (a new or renamed field, seed or sample data). Keep the edit minimal so it doesn't conflict with editors' work.
- **`master` moves without you** because of CMS commits. Pull before branching or merging, and expect content commits like `Update Page "home"` in history.
- Locally, edit content through `/admin` → **Work with Local Repository** in a Chromium browser. It writes to `src/content/` directly.
- **The repo and its history are public.** Never commit secrets: the CMS Additions admin secret, tokens, or any `.env` file.

## Git workflow

| Branch | Purpose |
| --- | --- |
| `feature/<name>` | New work, branched from `develop` |
| `develop` | Staging |
| `master` | Production (and the CMS's target) |

- Merges are done **locally** (no pull requests): `feature/*` → `develop` → `master`, with merge commits (`Merge feature/x into develop`).
- Claude may merge a feature branch into `develop` when asked. Merge `develop` into `master` (a production release) **only when explicitly asked**.
- Merge `master` back into `develop` from time to time so staging has the CMS's latest content.
- Commit messages: imperative subject line, then a short body explaining why.

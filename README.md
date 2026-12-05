# sveltia-tlbss

SvelteKit 3 site with content managed by [Sveltia CMS](https://sveltiacms.app) (Git-based, no database).

Requires Node 22.17+ (this machine uses Node 24 via nvm).

## Develop

```sh
npm install
npm run dev
```

- Site: http://localhost:5173
- CMS: http://localhost:5173/admin. Use a Chromium browser, click **Work with Local Repository**, and select this project folder. Edits are written straight to `src/content` and hot-reload the site.

## Layout

| Path | Purpose |
| --- | --- |
| `static/admin/index.html` | Loads Sveltia CMS |
| `static/admin/config.yml` | CMS collections and Page Builder block definitions |
| `src/content/pages/*.json` | Pages (`home.json` → `/`, `about.json` → `/about`) |
| `src/content/settings/site.json` | Site title and navigation |
| `static/uploads/` | Media uploaded through the CMS |
| `src/lib/server/content.ts` | Loads content (bundled at build time) |
| `src/lib/types.ts` | Content and block types |
| `src/lib/blocks/` | Block components, `registry.ts` and `BlockRenderer.svelte` |
| `src/routes/[[slug]]/` | Renders any page by slug |

## Adding a Page Builder block

1. `static/admin/config.yml`: add an entry under `blocks` → `types` (its `name` is the block's `type`).
2. `src/lib/types.ts`: add an interface and include it in the `Block` union.
3. `src/lib/blocks/<Name>.svelte`: a component whose props are the block's fields.
4. `src/lib/blocks/registry.ts`: map the type to the component. TypeScript errors until this is done.

## Deploying

The site is hosted on Vercel (`adapter-auto` in `vite.config.ts` detects it). Vercel deploys `master` to production when it changes. Content is bundled at build time, so every CMS commit needs a new deployment.

Vercel blocks deployments of CMS commits, because their author isn't a Vercel user. The **Deploy CMS edits** GitHub Action (`.github/workflows/deploy-cms-commits.yml`) deploys them through a Vercel deploy hook instead. To set it up:

1. In Vercel, open the project's **Settings → Git → Deploy Hooks** and create a hook for the `master` branch.
2. In GitHub, open the repository's **Settings → Secrets and variables → Actions** and save the hook's URL as a secret named `VERCEL_DEPLOY_HOOK`.

Treat the hook URL like a password: anyone who has it can trigger deployments.

## Branches

| Branch | Purpose |
| --- | --- |
| `feature/{feature-name}` | New work, branched from `develop` |
| `develop` | Staging — features are merged here first |
| `master` | Production — `develop` is merged here to release |

The CMS (`backend` in `static/admin/config.yml`) commits content edits to `akenins/tlbss-sveltia` on `master`, so content goes live without passing through staging. Merge `master` back into `develop` from time to time so staging has the latest content.

## CMS sign-in

The live `/admin` signs in through [Sveltia CMS Additions](https://sveltiacms.app/en/docs/additions), a Cloudflare Worker at `https://sveltia-cms-additions.alekskenins.workers.dev` (its config lives in a separate `sveltia-cms-additions` repo). Editors don't need GitHub accounts: admins add them under **Administration → Users** in the CMS with a username and temporary password. The admin secret that unlocks the setup wizard is kept in a password manager, not in this repo.

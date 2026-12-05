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

The Vercel project is on the Hobby plan, which only deploys a commit from this private repo if its author is the account owner (matched by email). Any other commit shows as **Blocked**, and deploy hooks are blocked the same way. So:

- **CMS editors need the owner's email.** CMS Additions uses each user's **Email** (Administration → Users → Edit User) as the commit author's email, or a made-up no-reply address if it's empty. Keep **Administration → Commit Author** on "The person who made the change": with the GitHub App as author, commits are blocked too.
- **Other editors' saves won't deploy** on Hobby, even with their own emails. That needs Vercel Pro (with them as team members) or a public repo.
- A blocked commit goes live with the next deployment of `master`, or with **Redeploy** in Vercel.

## Branches

| Branch | Purpose |
| --- | --- |
| `feature/{feature-name}` | New work, branched from `develop` |
| `develop` | Staging — features are merged here first |
| `master` | Production — `develop` is merged here to release |

The CMS (`backend` in `static/admin/config.yml`) commits content edits to `akenins/tlbss-sveltia` on `master`, so content goes live without passing through staging. Merge `master` back into `develop` from time to time so staging has the latest content.

## CMS sign-in

The live `/admin` signs in through [Sveltia CMS Additions](https://sveltiacms.app/en/docs/additions), a Cloudflare Worker at `https://sveltia-cms-additions.alekskenins.workers.dev` (its config lives in a separate `sveltia-cms-additions` repo). Editors don't need GitHub accounts: admins add them under **Administration → Users** in the CMS with a username and temporary password. The admin secret that unlocks the setup wizard is kept in a password manager, not in this repo.

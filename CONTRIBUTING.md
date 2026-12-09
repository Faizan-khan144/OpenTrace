# Contributing to OpenTrace

Thanks for helping grow the directory. Everything here is plain JavaScript —
no build tooling beyond Vite, no backend, no accounts.

## Ways to contribute

| Contribution | What it looks like |
| --- | --- |
| Add a resource | One new object in the right `src/data/resources/*.js` file |
| Fix a resource | Correct a URL, description, pricing, platform, or category |
| Report a dead link | Open the "Broken resource" issue template |
| Improve the app | Bug fixes, accessibility, performance, copy, or new features |

## Local setup

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # node --test, no test framework needed
npm run lint
npm run validate # checks every resource against the data schema
npm run build
```

`npm run build` runs validation and regenerates `public/sitemap.xml` first, so a
broken entry fails the build locally instead of on deploy.

## Adding a resource

1. Open the file for the category that matches the resource, e.g.
   `src/data/resources/development.js` for developer tools.
2. Append an object to the array using the exact schema below.
3. Pick an existing `category` / `subcategory` pair from
   `src/data/categories.js`. Do not invent new ones in a resource PR — open a
   separate proposal first.
4. Run `npm run validate` and `npm test`.
5. Open a PR with the resource, the category it belongs to, and one sentence on
   why it earns a place in the directory.

### Resource schema

```js
{
  id: 'figma',                    // lowercase kebab-case, unique forever
  name: 'Figma',                  // official product name
  url: 'https://www.figma.com',   // https only, no tracking parameters
  description: 'Collaborative interface design tool for UI, prototyping, and design systems.',
  category: 'design',             // must exist in src/data/categories.js
  subcategory: 'ui-design',       // must belong to the category above
  tags: ['design', 'ui', 'prototyping', 'collaboration'],
  pricing: 'Free tier',           // Free | Free tier | Freemium | Paid
  platform: 'Web',                // Web | Mobile | Desktop | Browser extension
  type: 'tool',                   // tool | platform | service | resource | community
  featured: false,                // curated picks only, ask a maintainer
  verified: true,                 // set true when you have opened the link yourself
}
```

Validation rules, enforced by `npm run validate`:

- `id` is unique and kebab-case
- `name` and `url` are unique in the catalog
- `url` uses `https://`
- `description` describes what the site actually does (24–220 characters)
- `tags` is a non-empty array of lowercase strings
- `pricing`, `platform`, and `type` use the allowed values above
- `featured` and `verified` are booleans

### What gets merged

OpenTrace is curated, not a link dump. A resource should be:

- **Real and reachable** — no parked domains, no affiliate landing pages
- **Useful on its own** — a page that helps someone finish a task
- **Not a duplicate** — check with `Ctrl+K` before adding
- **Accurately described** — no marketing claims you cannot verify

## Code guidelines

- Match the existing structure and naming (see `README.md › Project structure`).
- Keep state local-first. New features must work with `localStorage` and no backend.
- Preserve keyboard access: everything reachable by keyboard, no focus traps.
- Add a `node --test` case for pure logic in `src/utils/` when behaviour changes.
- Do not add dependencies for something a few lines of JavaScript can do.

## Commit and PR style

- `feat: ...`, `fix: ...`, `data: add <resource>`, `docs: ...`, `chore: ...`
- Keep PRs focused: one resource batch or one behaviour change per PR.
- PRs must pass CI (lint, tests, data validation, build).
- If you change a URL or remove a resource, say why in the PR description.

## Maintainers

Review checklist for resource PRs:

1. `npm run validate` passes and the new entries sit in the correct category.
2. CI is green on both Node versions.
3. The URL opens and matches the description.
4. `verified` is only true when the reviewer has checked the site.
5. Merge, then let the next deploy regenerate the sitemap.

Questions? Open a discussion instead of an issue when the topic is open-ended.

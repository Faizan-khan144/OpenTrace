# OpenTrace

> Find the right website for anything.

**OpenTrace** is a structured map of useful websites and resources across the web. Instead of hoarding bookmarks, explore a searchable directory organized into categories → subcategories → resources.

**[Open the live site →](https://opentrace-faizan.vercel.app)**

![CI](https://github.com/Faizan-khan144/OpenTrace/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-e11d48)

## What it does

- Browse categories like **Development**, **AI Tools**, **Design**, **Cybersecurity**, and **Research**
- Drill into subcategories to find hand-curated resources
- Search by name, description, category, subcategory, or tags — typos included
- Describe a task ("I need a website to compress images") and get deterministic suggestions — no AI APIs
- Compare a resource with its **alternatives** in the same subcategory
- Save favorites, build collections, track recently visited resources, and keep private notes

## Core features

| Feature | Description |
| --- | --- |
| Interactive resource map | Category → subcategory → resource exploration with an expandable map UI |
| Instant search | Keyboard-friendly search across all resource fields, with typo tolerance |
| Task-based search | Local matching for natural-language tasks |
| Shareable filters | Query, category, pricing, platform, type, and sort all live in the URL |
| Filters | Category, subcategory, pricing, platform, type, verified, featured |
| Alternatives | `/alternatives/:id` ranks similar resources by subcategory, tags, and category |
| Favorites | Star resources and review them on `/favorites` |
| Collections | Reusable personal collections persisted in the browser |
| Recently visited | Automatic local history of opened resources |
| Personal notes | Per-resource private notes stored only in your browser |
| Backup | Export and import all local data as JSON |
| Submit resources | Add websites to your local directory, clearly marked as pending review |
| Report resources | Flag broken links, incorrect details, duplicates, and miscategorizations |
| Themes | Dark (default) and light modes, persisted locally |
| Offline | Installable PWA that keeps working without a connection |

## Tech stack

- **React 19** + **Vite** — fast, modern frontend tooling
- **TypeScript** — app code is `.ts`/`.tsx`; `npm run typecheck` verifies it
- **Tailwind CSS v4** — utility-first styling with a custom design system
- **React Router v7** — clean application routing
- **Lucide React** — consistent iconography
- **localStorage** — all user state (favorites, collections, history, notes, submissions, reports, theme)

There is **no backend**. Everything personal lives in your browser, and no accounts are required.

## Project structure

```
src/
  components/        Reusable UI (cards, map, search, filters, modals, layout)
  context/           App state provider composed from feature hooks
  data/
    categories.js    Category and subcategory definitions
    resources/       One data file per category + aggregator index
  hooks/             Feature hooks (favorites, collections, recent, notes, …)
  layouts/           Application shell (top nav, footer, outlet)
  pages/             Route pages
  utils/             Search, task search, filters, alternatives, URL state, storage
  styles/            Design-system tokens built on Tailwind v4
scripts/
  validate-data.mjs  Schema check for every resource (runs before build + CI)
  generate-sitemap.mjs  Builds public/sitemap.xml from the catalog
  check-links.mjs    Weekly dead-link report (GitHub Actions)
```

Routing:

```
/                        Home — hero, featured, popular, interactive map
/explore                 Search + filters + full directory (state lives in the URL)
/category/:categoryId    Single category view
/resource/:id            Resource details, notes, related, report
/alternatives/:id        Alternatives ranked by similarity
/favorites               Starred resources
/collections             Personal collections
/recent                  Recently visited resources
/submit                  Submit a resource
/about                   About OpenTrace
```

## Local setup

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Production build (validates data + regenerates the sitemap first)
npm run build

# Preview the production build
npm run preview

# Lint
npm run lint

# Type check
npm run typecheck

# Tests (node --test, no test framework)
npm test

# Data schema check
npm run validate

# Dead-link report for the catalog
node scripts/check-links.mjs --limit 25
```

Node **20.19+** is required.

## Data model

A resource is a plain object in `src/data/resources/<category>.js`:

```js
{
  id: 'figma',
  name: 'Figma',
  url: 'https://www.figma.com',
  description: 'Collaborative interface design tool for UI, prototyping, and design systems.',
  category: 'design',
  subcategory: 'ui-design',
  tags: ['design', 'ui', 'prototyping'],
  pricing: 'Free tier',   // Free | Free tier | Freemium | Paid
  platform: 'Web',        // Web | Mobile | Desktop | Browser extension
  type: 'tool',           // tool | platform | service | resource | community
  featured: false,
  verified: true,
}
```

`npm run validate` enforces unique ids and names, https URLs, real
category/subcategory pairs, allowed enum values, and sensible descriptions.
CI blocks PRs that break the schema.

## Contributing

Resource additions are the most useful contribution. Read
[CONTRIBUTING.md](./CONTRIBUTING.md) for the schema, validation rules, and the
review checklist — one object in the right data file is usually the whole PR.

## Feature overview

- **Search everywhere** — press `/` or `Ctrl+K` to focus search from anywhere.
- **Keyboard navigation** — arrow keys move through search results, `Enter` opens.
- **Shareable exploration** — copy the URL from `/explore` and the exact filters come with it.
- **Multi-filter exploration** — combine category, subcategory, pricing, platform, and type filters.
- **Everything local** — clear your browser storage to reset the app to its seeded catalog.
- **Curated data** — resources are real, hand-checked websites with no invented claims.
- **Typo tolerance** — `figmaa` still finds Figma, without shipping a search dependency.

## Roadmap

- Community-curated reviews and vote-based ranking (needs a backend decision)
- Browser extension for one-click saving
- Build-time prerendering for crawlable resource and category pages
- Richer comparison view (`/compare?ids=…`)
- Continuous catalog expansion and coverage of empty subcategories

## License

MIT — see [LICENSE](./LICENSE).

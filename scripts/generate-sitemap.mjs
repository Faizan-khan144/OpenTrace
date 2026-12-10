#!/usr/bin/env node
// Generates public/sitemap.xml from the category and resource catalog.
// Runs automatically before `npm run build` so new entries ship indexed.

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { resources } from '../src/data/resources/index.js'
import { categories } from '../src/data/categories.js'

const SITE_URL = (process.env.SITE_URL || 'https://opentrace-faizan.vercel.app').replace(/\/+$/, '')

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const today = new Date().toISOString().slice(0, 10)

const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/explore', priority: '0.9', changefreq: 'weekly' },
  { path: '/submit', priority: '0.5', changefreq: 'monthly' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
]

const urls = [
  ...staticRoutes,
  ...categories.map((category) => ({
    path: `/category/${category.id}`,
    priority: '0.8',
    changefreq: 'weekly',
  })),
  ...resources.map((resource) => ({
    path: `/resource/${resource.id}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
  ...resources.map((resource) => ({
    path: `/alternatives/${resource.id}`,
    priority: '0.6',
    changefreq: 'monthly',
  })),
]

const escapeXml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const body = urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(SITE_URL + entry.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`

writeFileSync(join(root, 'public', 'sitemap.xml'), xml)
console.log(`✔ sitemap.xml written — ${urls.length} URLs`)

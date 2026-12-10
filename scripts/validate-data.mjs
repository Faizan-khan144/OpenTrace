#!/usr/bin/env node
// Validates every resource in src/data/resources against the directory schema.
// Run with `npm run validate`; also runs as part of `npm run build` and CI.

import { resources } from '../src/data/resources/index.js'
import { categories } from '../src/data/categories.js'
import { PRICING_OPTIONS, TYPE_OPTIONS } from '../src/utils/filters.ts'

const errors = []
const warnings = []

const categoryById = new Map(categories.map((c) => [c.id, c]))
const subcategoryIds = new Set()
for (const category of categories) {
  for (const sub of category.subcategories) {
    subcategoryIds.add(`${category.id}/${sub.id}`)
  }
}

const seenIds = new Map()
const seenUrls = new Map()
const seenNames = new Map()

function fail(resource, message) {
  const label = resource && resource.id ? resource.id : '<missing id>'
  errors.push(`${label}: ${message}`)
}

if (!Array.isArray(resources) || resources.length === 0) {
  fail(null, 'the resource catalog is empty')
}

resources.forEach((resource, index) => {
  const label = resource && resource.id ? resource.id : `#${index}`

  if (!resource || typeof resource !== 'object') {
    errors.push(`${label}: entry is not an object`)
    return
  }

  // Identity
  if (!resource.id || typeof resource.id !== 'string') {
    fail(resource, 'id is required and must be a string')
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(resource.id)) {
      fail(resource, `id "${resource.id}" must be lowercase kebab-case`)
    }
    if (seenIds.has(resource.id)) {
      fail(resource, `duplicate id (also used at catalog index ${seenIds.get(resource.id)})`)
    } else {
      seenIds.set(resource.id, index)
    }
  }

  if (!resource.name || typeof resource.name !== 'string') {
    fail(resource, 'name is required and must be a string')
  } else {
    const key = resource.name.trim().toLowerCase()
    if (seenNames.has(key)) {
      fail(resource, `duplicate name "${resource.name}"`)
    } else {
      seenNames.set(key, index)
    }
  }

  // URL
  if (!resource.url || typeof resource.url !== 'string') {
    fail(resource, 'url is required and must be a string')
  } else {
    if (!resource.url.startsWith('https://')) {
      fail(resource, `url must use https:// (got "${resource.url}")`)
    }
    try {
      new URL(resource.url)
    } catch {
      fail(resource, `url is not a valid absolute URL ("${resource.url}")`)
    }
    const normalized = resource.url.replace(/\/+$/, '').toLowerCase()
    if (seenUrls.has(normalized)) {
      warnings.push(`${label}: url is also used by "${seenUrls.get(normalized)}"`)
    } else {
      seenUrls.set(normalized, resource.id)
    }
  }

  // Description
  if (!resource.description || typeof resource.description !== 'string') {
    fail(resource, 'description is required and must be a string')
  } else if (resource.description.length < 24) {
    warnings.push(`${label}: description is very short (${resource.description.length} chars)`)
  } else if (resource.description.length > 220) {
    warnings.push(`${label}: description is very long (${resource.description.length} chars)`)
  }

  // Classification
  if (!categoryById.has(resource.category)) {
    fail(resource, `unknown category "${resource.category}"`)
  }
  if (!subcategoryIds.has(`${resource.category}/${resource.subcategory}`)) {
    fail(
      resource,
      `unknown subcategory "${resource.subcategory}" for category "${resource.category}"`,
    )
  }

  // Tags
  if (!Array.isArray(resource.tags) || resource.tags.length === 0) {
    fail(resource, 'tags must be a non-empty array')
  } else {
    for (const tag of resource.tags) {
      if (typeof tag !== 'string' || tag.trim() === '') {
        fail(resource, 'tags must be non-empty strings')
        break
      }
      if (tag !== tag.toLowerCase()) {
        warnings.push(`${label}: tag "${tag}" should be lowercase`)
      }
    }
  }

  // Enumerations
  if (!PRICING_OPTIONS.includes(resource.pricing)) {
    fail(resource, `pricing must be one of ${PRICING_OPTIONS.join(', ')} (got "${resource.pricing}")`)
  }
  if (!TYPE_OPTIONS.includes(resource.type)) {
    fail(resource, `type must be one of ${TYPE_OPTIONS.join(', ')} (got "${resource.type}")`)
  }
  if (!resource.platform || typeof resource.platform !== 'string') {
    fail(resource, 'platform is required (e.g. "Web", "Windows", "iOS")')
  }

  // Flags
  for (const flag of ['featured', 'verified']) {
    if (typeof resource[flag] !== 'boolean') {
      fail(resource, `${flag} must be a boolean`)
    }
  }
})

// Every category should stay discoverable.
for (const category of categories) {
  const count = resources.filter((r) => r.category === category.id).length
  if (count === 0) {
    warnings.push(`category "${category.id}" has no resources`)
  }
  for (const sub of category.subcategories) {
    const subCount = resources.filter(
      (r) => r.category === category.id && r.subcategory === sub.id,
    ).length
    if (subCount === 0) {
      warnings.push(`subcategory "${category.id}/${sub.id}" has no resources`)
    }
  }
}

const summary = `${resources.length} resources · ${categories.length} categories · ${seenUrls.size} unique URLs`

if (warnings.length > 0) {
  console.log(`\n⚠ ${warnings.length} warning(s):`)
  for (const warning of warnings) console.log(`  - ${warning}`)
}

if (errors.length > 0) {
  console.error(`\n✖ ${errors.length} error(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  console.error(`\n${summary}`)
  process.exit(1)
}

console.log(`✔ Data valid — ${summary}`)

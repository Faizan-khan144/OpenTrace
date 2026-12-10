import { getCategory, subcategoryLabel } from '../data/categories.js'
import type { Resource, SearchResult } from '../types.ts'

const STOPWORDS = new Set([
  'a', 'an', 'the', 'for', 'and', 'or', 'to', 'of', 'on', 'in', 'at', 'by',
  'with', 'i', 'need', 'want', 'my', 'is', 'are', 'we', 'you', 'that', 'this',
  'it', 'me', 'help', 'find', 'looking', 'something', 'website', 'site', 'which',
  'can', 'could', 'should', 'does', 'do', 'there', 'be', 'then', 'them', 'have',
  'has', 'some', 'any', 'about', 'from', 'use', 'using', 'used', 'make', 'makes',
  'get', 'got', 'best', 'good', 'great', 'please', 'know', 'show', 'see', 'how',
  'what', 'where', 'when', 'who', 'why', 'as', 'so', 'if', 'was', 'were',
])

export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s#.+-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
}

function splitWords(text: string): string[] {
  return text.split(/[^a-z0-9]+/).filter((word) => word.length > 1)
}

const WORD_CACHE = new WeakMap<Resource, { name: string[]; tags: string[] }>()

function wordsOf(resource: Resource) {
  const cached = WORD_CACHE.get(resource)
  if (cached) return cached
  const words = {
    name: splitWords(resource.name.toLowerCase()),
    tags: (resource.tags || []).flatMap((tag) => splitWords(tag.toLowerCase())),
  }
  WORD_CACHE.set(resource, words)
  return words
}

function buildBlob(resource: Resource) {
  const category = getCategory(resource.category)
  const sub = subcategoryLabel(resource.category, resource.subcategory)
  return {
    name: resource.name.toLowerCase(),
    description: resource.description.toLowerCase(),
    tags: resource.tags.map((t) => t.toLowerCase()),
    category: (category ? category.name : resource.category).toLowerCase(),
    subcategory: sub.toLowerCase(),
    type: resource.type.toLowerCase(),
    pricing: resource.pricing.toLowerCase(),
  }
}

/**
 * Levenshtein distance with an early exit once the budget is exceeded, so
 * typo matching stays cheap enough to run on every keystroke.
 */
export function editDistance(a: string, b: string, max: number = Infinity): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1

  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  const current = new Array<number>(b.length + 1)

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i
    let rowMin = current[0]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost)
      if (current[j] < rowMin) rowMin = current[j]
    }
    if (rowMin > max) return max + 1
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j]
  }
  return previous[b.length]
}

function typoBudget(term: string): number {
  if (term.length < 4) return 0
  if (term.length >= 8) return 2
  return 1
}

function fuzzyHits(term: string, words: string[]): boolean {
  const budget = typoBudget(term)
  if (budget === 0) return false
  for (const word of words) {
    if (Math.abs(word.length - term.length) > budget) continue
    if (editDistance(term, word, budget) <= budget) return true
  }
  return false
}

function scoreResource(resource: Resource, terms: string[]): number {
  const blob = buildBlob(resource)
  const words = wordsOf(resource)
  let score = 0
  for (const term of terms) {
    let termScore = 0
    if (blob.name === term) termScore += 14
    else if (blob.name.includes(term)) termScore += 9
    if (blob.tags.some((t) => t === term)) termScore += 8
    else if (blob.tags.some((t) => t.startsWith(term))) termScore += 5
    if (blob.category === term || blob.category.includes(term)) termScore += 6
    if (blob.subcategory === term || blob.subcategory.includes(term)) termScore += 5
    if (blob.description.includes(term)) termScore += 2
    if (blob.type === term) termScore += 1
    if (blob.pricing.includes(term)) termScore += 1

    // Typo tolerance: only pay for it when the term matched nothing exactly.
    if (termScore === 0) {
      if (fuzzyHits(term, words.name)) termScore += 4
      else if (fuzzyHits(term, words.tags)) termScore += 3
      else if (fuzzyHits(term, splitWords(blob.category))) termScore += 2
    }

    score += termScore
  }
  return score
}

export function searchResources(resources: Resource[], query: string): SearchResult[] {
  const terms = tokenize(query)
  if (terms.length === 0) {
    return resources.map((resource) => ({ ...resource, _score: 0 }))
  }

  return resources
    .map((resource) => ({ resource, score: scoreResource(resource, terms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => ({ ...entry.resource, _score: entry.score }))
}

export function hasActiveQuery(query: string): boolean {
  return tokenize(query).length > 0
}

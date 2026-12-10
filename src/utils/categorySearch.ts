import { categories } from '../data/categories.js'
import { tokenize } from './search.ts'
import type { Resource } from '../types.ts'

// "images" should still match a subcategory called "Image Generation".
function stem(term: string): string {
  if (term.length > 3 && term.endsWith('s') && !term.endsWith('ss')) return term.slice(0, -1)
  return term
}

function scoreName(name: string, terms: string[]): number {
  const haystack = name.toLowerCase()
  const words = haystack.split(/[^a-z0-9]+/)
  let score = 0
  for (const raw of terms) {
    const term = stem(raw)
    if (haystack === term || haystack === raw) {
      score += 20
      continue
    }
    if (words.includes(term) || words.includes(raw)) {
      score += 14
      continue
    }
    if (haystack.startsWith(term) || haystack.startsWith(raw)) {
      score += 10
      continue
    }
    if (haystack.includes(term) || haystack.includes(raw)) score += 6
  }
  return score
}

interface DirectoryMatch {
  key: string
  category: (typeof categories)[number]
  subcategory: { id: string; name: string } | null
  score: number
}

/**
 * Directory-level matches for the search box. Typing "ai" or "image" should
 * surface the AI Tools category and the Image Generation/Editing subcategories
 * before a long list of individual resources.
 */
export function searchCategories(query: string, limit = 4): DirectoryMatch[] {
  const terms = tokenize(query)
  if (terms.length === 0 || limit <= 0) return []

  const matches: DirectoryMatch[] = []

  for (const category of categories) {
    const categoryScore = scoreName(category.name, terms)

    for (const subcategory of category.subcategories) {
      const subScore = scoreName(subcategory.name, terms)
      if (subScore > 0) {
        matches.push({
          key: `sub:${category.id}/${subcategory.id}`,
          category,
          subcategory,
          score: subScore + 2,
        })
      }
    }

    if (categoryScore > 0) {
      matches.push({
        key: `cat:${category.id}`,
        category,
        subcategory: null,
        score: categoryScore,
      })
    }
  }

  matches.sort((a, b) => b.score - a.score || a.category.name.localeCompare(b.category.name))

  // Keep only the strongest entry per category so a category with three
  // matching subcategories does not fill the whole dropdown.
  const seen = new Set<string>()
  const result: DirectoryMatch[] = []
  for (const match of matches) {
    if (seen.has(match.category.id)) continue
    seen.add(match.category.id)
    result.push(match)
    if (result.length >= limit) break
  }
  return result
}

export function categoryMatchHref(match: DirectoryMatch | null): string {
  if (!match) return '/explore'
  if (match.subcategory) {
    return `/explore?category=${match.category.id}&subcategory=${match.subcategory.id}`
  }
  return `/category/${match.category.id}`
}

export function categoryMatchLabel(match: DirectoryMatch | null): string {
  if (!match) return ''
  return match.subcategory ? match.subcategory.name : match.category.name
}

import type { Resource } from '../types.ts'

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function getAlternatives(resource: Resource, all: Resource[], limit = 12): Resource[] {
  if (!resource) return []

  const hostname = safeHostname(resource.url)
  const tags = new Set((resource.tags || []).map((tag) => tag.toLowerCase()))

  const scored = all
    .filter((candidate) => candidate.id !== resource.id)
    .filter((candidate) => safeHostname(candidate.url) !== hostname)
    .map((candidate) => {
      let score = 0
      if (candidate.subcategory === resource.subcategory) score += 10
      if (candidate.category === resource.category) score += 4
      for (const tag of candidate.tags || []) {
        if (tags.has(tag.toLowerCase())) score += 2
      }
      return { resource: candidate, score }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.resource.verified) - Number(a.resource.verified) ||
        a.resource.name.localeCompare(b.resource.name),
    )

  return scored.slice(0, limit).map((entry) => entry.resource)
}

export function alternativesTitle(resource: Resource | null): string {
  return resource ? `Alternatives to ${resource.name}` : 'Alternatives'
}

import type { Resource, Filters } from '../types.ts'

export const PRICING_OPTIONS: string[] = ['Free', 'Free tier', 'Freemium', 'Paid']

export const TYPE_OPTIONS: string[] = ['tool', 'platform', 'service', 'resource', 'community']

export function appliesFilters(resource: Resource, filters: Filters): boolean {
  const inList = (list: string[], value: string) => list.length === 0 || list.includes(value)
  if (filters.category && resource.category !== filters.category) return false
  if (filters.subcategory && resource.subcategory !== filters.subcategory) return false
  if (filters.pricing && !inList(filters.pricing, resource.pricing)) return false
  if (filters.platform && !inList(filters.platform, resource.platform)) return false
  if (filters.type && !inList(filters.type, resource.type)) return false
  if (filters.verified && !resource.verified) return false
  if (filters.featured && !resource.featured) return false
  return true
}

export function applyFilters(resources: Resource[], filters: Filters): Resource[] {
  return resources.filter((r) => appliesFilters(r, filters))
}

export function filtersActive(filters: Filters): boolean {
  return Boolean(
    filters.category ||
    filters.subcategory ||
    (filters.pricing && filters.pricing.length) ||
    (filters.platform && filters.platform.length) ||
    (filters.type && filters.type.length) ||
    filters.verified ||
    filters.featured,
  )
}

import { categories } from '../data/categories.js'
import { PRICING_OPTIONS, TYPE_OPTIONS } from './filters.ts'
import type { Filters, ExploreState } from '../types.ts'

export const PLATFORM_OPTIONS: string[] = ['Web', 'Mobile', 'Desktop', 'Browser extension']

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Top match' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'verified', label: 'Verified first' },
  { id: 'featured', label: 'Featured first' },
]

const SORT_IDS = new Set(SORT_OPTIONS.map((option) => option.id))

export const EMPTY_FILTERS: Filters = {
  category: '',
  subcategory: '',
  pricing: [],
  platform: [],
  type: [],
  verified: false,
  featured: false,
}

const CATEGORY_BY_ID = new Map(categories.map((category) => [category.id, category]))

/**
 * Reads the explore state out of URL search params so every filtered view is
 * linkable and survives reloads. Unknown values are dropped instead of applied.
 */
export function parseExploreParams(params: URLSearchParams): ExploreState {
  const get = (key: string) => params.get(key) || ''

  const rawCategory = get('category')
  const category = CATEGORY_BY_ID.has(rawCategory) ? rawCategory : ''
  const categoryDef = category ? CATEGORY_BY_ID.get(category) : null

  const rawSubcategory = get('subcategory')
  const subcategory =
    categoryDef && categoryDef.subcategories.some((sub) => sub.id === rawSubcategory)
      ? rawSubcategory
      : ''

  const readList = (key: string, allowed: string[]) =>
    get(key)
      .split(',')
      .map((value) => value.trim())
      .filter((value) => allowed.includes(value))

  const sort = get('sort')

  return {
    query: get('q'),
    sort: SORT_IDS.has(sort) ? sort : 'relevance',
    filters: {
      category,
      subcategory,
      pricing: readList('pricing', PRICING_OPTIONS),
      platform: readList('platform', PLATFORM_OPTIONS),
      type: readList('type', TYPE_OPTIONS),
      verified: get('verified') === '1',
      featured: get('featured') === '1',
    },
  }
}

/**
 * The inverse of parseExploreParams. Defaults are omitted so clean URLs stay
 * clean (no `?sort=relevance&verified=0` noise).
 */
export function buildExploreParams(state: Partial<ExploreState>): URLSearchParams {
  const params = new URLSearchParams()
  const query = (state.query || '').trim()
  if (query) params.set('q', query)
  const sort = state.sort || 'relevance'
  if (sort && sort !== 'relevance') params.set('sort', sort)
  const filters = { ...EMPTY_FILTERS, ...(state.filters || {}) }
  if (filters.category) params.set('category', filters.category)
  if (filters.subcategory) params.set('subcategory', filters.subcategory)
  if (filters.pricing && filters.pricing.length) params.set('pricing', filters.pricing.join(','))
  if (filters.platform && filters.platform.length) params.set('platform', filters.platform.join(','))
  if (filters.type && filters.type.length) params.set('type', filters.type.join(','))
  if (filters.verified) params.set('verified', '1')
  if (filters.featured) params.set('featured', '1')
  return params
}

export function hasExploreState({ query = '', sort = 'relevance', filters = EMPTY_FILTERS }: Partial<ExploreState>): boolean {
  return Boolean(
    query.trim() ||
      filters.category ||
      filters.subcategory ||
      (filters.pricing && filters.pricing.length) ||
      (filters.platform && filters.platform.length) ||
      (filters.type && filters.type.length) ||
      filters.verified ||
      filters.featured ||
      (sort && sort !== 'relevance'),
  )
}

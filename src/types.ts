export interface Resource {
  id: string
  name: string
  url: string
  description: string
  category: string
  subcategory: string
  tags: string[]
  pricing: string
  platform: string
  type: string
  featured: boolean
  verified: boolean
}

export interface Filters {
  category: string
  subcategory: string
  pricing: string[]
  platform: string[]
  type: string[]
  verified: boolean
  featured: boolean
}

export interface SearchResult extends Resource {
  _score: number
}

export interface ExploreState {
  query: string
  sort: string
  filters: Filters
}

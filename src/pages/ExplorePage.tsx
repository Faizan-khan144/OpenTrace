import { useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { resources, getByCategory } from '../data/resources/index.js'
import { categories } from '../data/categories.js'
import { searchResources } from '../utils/search.ts'
import { taskSearchResources } from '../utils/taskSearch.ts'
import { applyFilters, filtersActive } from '../utils/filters.ts'
import { searchCategories, categoryMatchHref, categoryMatchLabel } from '../utils/categorySearch.ts'
import {
  EMPTY_FILTERS,
  SORT_OPTIONS,
  buildExploreParams,
  parseExploreParams,
} from '../utils/urlState.ts'
import SearchBar from '../components/SearchBar'
import FiltersPanel from '../components/FiltersPanel'
import ResourceGrid from '../components/ResourceGrid'
import PageHeader from '../components/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle.ts'

const PAGE_SIZE = 24

export default function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const paramsKey = params.toString()
  // The URL is the single source of truth, so every filtered view is linkable.
  const { query, sort, filters } = useMemo(
    () => parseExploreParams(params),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramsKey],
  )

  useDocumentTitle(query ? `${query} � Explore � OpenTrace` : 'Explore � OpenTrace')

  const applyState = (next, { replace = false } = {}) => {
    setParams(buildExploreParams(next), { replace })
    setVisibleCount(PAGE_SIZE)
  }

  const setQuery = (value) => {
    applyState({ query: value, sort, filters }, { replace: true })
  }

  const changeFilters = (updater) => {
    const patch = typeof updater === 'function' ? updater(filters) : updater
    applyState({ query, sort, filters: { ...filters, ...patch } })
  }

  const changeSort = (value) => {
    applyState({ query, sort: value, filters })
  }

  const resetAll = () => {
    applyState({ query: '', sort: 'relevance', filters: EMPTY_FILTERS })
  }

  const counts = useMemo(
    () => ({
      byCategory: Object.fromEntries(
        categories.map((c) => [c.id, getByCategory(c.id).length]),
      ),
      bySubcategory: (() => {
        const map = {}
        for (const c of categories) {
          for (const s of c.subcategories) {
            map[s.id] = resources.filter(
              (r) => r.category === c.id && r.subcategory === s.id,
            ).length
          }
        }
        return map
      })(),
      verified: resources.filter((r) => r.verified).length,
      featured: resources.filter((r) => r.featured).length,
    }),
    [],
  )

  const directoryMatches = useMemo(
    () => (query.trim().length > 1 ? searchCategories(query, 4) : []),
    [query],
  )

  const results = useMemo(() => {
    let pool = resources
    if (filtersActive(filters)) {
      pool = applyFilters(pool, filters)
    }
    if (query.trim()) {
      const keyword = searchResources(pool, query)
      if (keyword.length >= 3 || pool.length <= 3) {
        pool = keyword
      } else {
        const task = taskSearchResources(resources, query)
        const keywordIds = new Set(keyword.map((r) => r.id))
        const extra = task.filter((r) => !keywordIds.has(r.id))
        pool = [...keyword, ...extra]
      }
    }
    const sorted = [...pool]
    switch (sort) {
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'verified':
        sorted.sort((a, b) => Number(b.verified) - Number(a.verified) || a.name.localeCompare(b.name))
        break
      case 'featured':
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
        break
      default:
        sorted.sort((a, b) => (b._score || 0) - (a._score || 0))
    }
    return sorted
  }, [query, sort, filters])

  const hasFilters = filtersActive(filters)
  const viewIsCustomized = hasFilters || Boolean(query.trim()) || sort !== 'relevance'

  const shown = results.slice(0, visibleCount)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Explore"
        title="Browse the directory"
        description="Search by name, description, category, or tags � or describe the task and OpenTrace will suggest the right resources."
      />

      <div className="mb-8 max-w-2xl">
        <SearchBar autoFocus large value={query} onValueChange={setQuery} />
        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-faint">
          Try: "I need a website to compress images"
        </p>
      </div>

      {directoryMatches.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
            Matching categories
          </span>
          {directoryMatches.map((match) => (
            <Link
              key={match.key}
              to={categoryMatchHref(match)}
              className="chip transition-colors hover:border-accent-soft hover:text-accent-soft"
            >
              {categoryMatchLabel(match)}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-20">
            <FiltersPanel filters={filters} setFilters={changeFilters} counts={counts} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-sub" aria-live="polite">
              <span className="font-semibold text-ink">{results.length}</span> resource{results.length === 1 ? '' : 's'}
              {hasFilters && ' � filtered'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                className="btn-ghost px-3 py-1.5 text-[13px] lg:hidden"
              >
                <SlidersHorizontal size={14} /> Filters
                {hasFilters && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
              </button>
              <select
                value={sort}
                onChange={(e) => changeSort(e.target.value)}
                className="input-base w-auto py-1.5 font-mono text-[11px] uppercase tracking-wider"
                aria-label="Sort results"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {viewIsCustomized && (
            <button
              onClick={resetAll}
              className="mb-4 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-faint transition-colors hover:text-accent-soft"
            >
              <X size={12} /> Reset view
            </button>
          )}

          <ResourceGrid resources={shown} />

          {visibleCount < results.length && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                className="btn-ghost px-5 py-2"
              >
                Show more ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto border-l border-line bg-canvas p-5 animate-fade-in">
            <FiltersPanel
              filters={filters}
              setFilters={changeFilters}
              counts={counts}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

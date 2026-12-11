import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CornerDownLeft, ExternalLink, Search, Sparkles } from 'lucide-react'
import { resources } from '../data/resources/index.js'
import { searchResources } from '../utils/search.ts'
import { taskSearchResources } from '../utils/taskSearch.ts'
import { searchCategories, categoryMatchHref, categoryMatchLabel } from '../utils/categorySearch.ts'
import { hostnameOf } from '../utils/url.ts'
import { getCategory } from '../data/categories.js'
import CategoryIcon from './CategoryIcon'
import { useApp } from '../hooks/useApp.ts'

type SearchBarProps = {
  size?: 'default' | 'large'
  large?: boolean
  onNavigate?: () => void
  value?: string
  onValueChange?: (value: string) => void
  autoFocus?: boolean
}

export default function SearchBar({ size = 'default', large = false, onNavigate, value, onValueChange, autoFocus = false }: SearchBarProps) {
  const navigate = useNavigate()
  const { recent, touchResource } = useApp()
  // Controlled when the parent owns the query (Explore filters live in the URL).
  const controlled = typeof value === 'string' && typeof onValueChange === 'function'
  const [internalQuery, setInternalQuery] = useState('')
  const query = controlled ? value : internalQuery
  const setQuery = controlled ? onValueChange : setInternalQuery
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const containerRef = useRef(null)

  const directoryResults = useMemo(
    () => (query.trim().length > 1 ? searchCategories(query, 3) : []),
    [query],
  )

  const keywordResults = useMemo(
    () => (query.trim() ? searchResources(resources, query).slice(0, 8) : []),
    [query],
  )

  const taskResults = useMemo(() => {
    const terms = query.trim().split(/\s+/).length
    if (!query.trim() || terms < 3) return []
    const results = taskSearchResources(resources, query)
    const keywordIds = new Set(keywordResults.slice(0, 4).map((r) => r.id))
    return results.filter((r) => !keywordIds.has(r.id)).slice(0, 4)
  }, [query, keywordResults])

  const recentResources = useMemo(
    () =>
      recent
        .map((entry) => resources.find((r) => r.id === entry.resourceId))
        .filter(Boolean)
        .slice(0, 5),
    [recent],
  )

  // One flat list keeps arrow-key navigation simple across every group.
  const flatItems = useMemo(
    () => [
      ...directoryResults.map((match) => ({ kind: 'directory', match })),
      ...keywordResults.map((resource) => ({ kind: 'resource', resource })),
      ...taskResults.map((resource) => ({ kind: 'resource', resource })),
    ],
    [directoryResults, keywordResults, taskResults],
  )

  const activeItem = flatItems[activeIndex]

  const emptyTerminal = recentResources.length > 0 && !query && open

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      } else if (e.key === '/' && !open && !e.target.closest('input, textarea')) {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onOutside)
    }
  }, [open])

  const navigateTo = (resource) => {
    touchResource(resource)
    setOpen(false)
    if (!controlled) setQuery('')
    navigate(`/resource/${resource.id}`)
    onNavigate?.()
  }

  const navigateToDirectory = (match) => {
    setOpen(false)
    if (!controlled) setQuery('')
    navigate(categoryMatchHref(match))
    onNavigate?.()
  }

  const pick = (item) => {
    if (!item) return
    if (item.kind === 'directory') navigateToDirectory(item.match)
    else navigateTo(item.resource)
  }

  const visible = open && (flatItems.length > 0 || emptyTerminal)

  const keyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % (flatItems.length || 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + flatItems.length) % (flatItems.length || 1))
    } else if (e.key === 'Enter') {
      if (flatItems[activeIndex]) {
        e.preventDefault()
        pick(flatItems[activeIndex])
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const onEnterWithoutMatches = () => {
    if (flatItems.length === 0 && query.trim()) {
      if (controlled) {
        setOpen(false)
      } else {
        navigate(`/explore?q=${encodeURIComponent(query.trim())}`)
        setOpen(false)
        onNavigate?.()
      }
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-2 rounded-xl border bg-surface transition-[border-color,box-shadow,background-color] duration-200 ease-out ${
          open && query
            ? 'border-accent/50 shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-accent)_10%,transparent)]'
            : 'border-line hover:border-line2'
        }`}
      >
        <Search size={16} className="ml-3.5 shrink-0 text-faint transition-colors group-focus-within:text-accent-soft" />
        <input
          ref={inputRef}
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={keyDown}
          onKeyUp={(e) => {
            if (e.key === 'Enter') onEnterWithoutMatches()
          }}
          placeholder="Search resources�  (press / or Ctrl+K)"
          className={`w-full bg-transparent text-ink placeholder:text-faint focus:outline-none ${
            size === 'large' ? 'py-3.5 text-base' : 'py-2.5 text-sm'
          }`}
          aria-label="Search resources"
          role="combobox"
          aria-expanded={visible}
          aria-autocomplete="list"
          aria-controls="search-results"
        />
        {query ? (
          <button
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="mr-2 rounded p-1 font-mono text-[11px] text-faint transition-colors hover:text-ink"
          >
            clear
          </button>
        ) : (
          <span className="mr-3 hidden shrink-0 items-center gap-1 rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint sm:flex">
            <CornerDownLeft size={10} /> /
          </span>
        )}
      </div>

      {visible && (
        <div
          id="search-results"
          role="listbox"
          aria-label="Search results"
          className="absolute z-40 mt-2 w-full origin-top overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/40 animate-menu-in"
        >
          {emptyTerminal && (
            <div className="px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-faint">
              Recently visited
            </div>
          )}
          {emptyTerminal &&
            recentResources.map((resource, index) => (
              <ResultRow
                key={resource.id}
                resource={resource}
                index={index}
                onPick={() => navigateTo(resource)}
              />
            ))}

          {directoryResults.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-faint">
                Categories
                <span className="ml-auto text-line2">{directoryResults.length}</span>
              </div>
              {directoryResults.map((match, index) => {
                const active =
                  activeItem?.kind === 'directory'
                    ? activeItem.match.key === match.key
                    : false
                return (
                  <DirectoryRow
                    key={match.key}
                    match={match}
                    index={index}
                    active={active}
                    onPick={() => navigateToDirectory(match)}
                  />
                )
              })}
            </div>
          )}

          {keywordResults.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-faint">
                Matches
                <span className="ml-auto text-line2">{keywordResults.length}</span>
              </div>
              {keywordResults.map((resource, index) => (
                <ResultRow
                  key={resource.id}
                  resource={resource}
                  index={index}
                  active={activeItem?.kind === 'resource' ? activeItem.resource.id === resource.id : false}
                  onPick={() => navigateTo(resource)}
                />
              ))}
            </div>
          )}

          {taskResults.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-faint">
                <Sparkles size={11} className="text-accent-soft" />
                Suggested for your task
                <span className="ml-auto text-line2">{taskResults.length}</span>
              </div>
              {taskResults.map((resource, index) => (
                <ResultRow
                  key={resource.id}
                  resource={resource}
                  index={index}
                  active={activeItem?.kind === 'resource' ? activeItem.resource.id === resource.id : false}
                  onPick={() => navigateTo(resource)}
                />
              ))}
            </div>
          )}

          <div className="hidden border-t border-line px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-faint sm:flex sm:items-center sm:gap-3">
            <span className="flex items-center gap-1"><span className="rounded border border-line px-1">?</span><span className="rounded border border-line px-1">?</span> navigate</span>
            <span className="flex items-center gap-1"><span className="rounded border border-line px-1">?</span> open</span>
            <span className="flex items-center gap-1"><span className="rounded border border-line px-1">esc</span> close</span>
          </div>
        </div>
      )}
    </div>
  )
}

function DirectoryRow({ match, active = false, onPick, index = 0 }) {
  const { category, subcategory } = match
  return (
    <button
      onClick={onPick}
      role="option"
      aria-selected={active}
      style={{ animationDelay: `${index * 25}ms` }}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 animate-fade-in ${
        active ? 'bg-surface2' : 'bg-transparent hover:bg-surface2'
      }`}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
        style={{
          borderColor: `${category.tint}33`,
          backgroundColor: `${category.tint}11`,
          color: category.tint,
        }}
      >
        <CategoryIcon name={category.icon} size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5 truncate text-sm font-medium text-ink">
          {categoryMatchLabel(match)}
          {subcategory && (
            <span className="truncate font-mono text-[10px] uppercase tracking-wider text-faint">
              in {category.name}
            </span>
          )}
        </span>
        <span className="block font-mono text-[11px] text-faint">
          {subcategory ? 'Subcategory' : 'Category'} � browse the map
        </span>
      </span>
      <ArrowRight size={14} className={active ? 'text-accent-soft' : 'text-faint'} />
    </button>
  )
}

function ResultRow({ resource, active = false, onPick, index = 0 }) {
  const category = getCategory(resource.category)
  return (
    <button
      onClick={onPick}
      role="option"
      aria-selected={active}
      style={{ animationDelay: `${index * 25}ms` }}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 animate-fade-in ${
        active ? 'bg-surface2' : 'bg-transparent hover:bg-surface2'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-ink">{resource.name}</span>
          <ExternalLink size={11} className="shrink-0 text-faint" />
        </div>
        <p className="truncate font-mono text-[11px] text-faint">
          {hostnameOf(resource.url)} � {category?.name}
        </p>
      </div>
      <ArrowRight size={14} className={active ? 'text-accent-soft' : 'text-faint'} />
    </button>
  )
}

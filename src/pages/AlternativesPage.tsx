import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { resources, getResource } from '../data/resources/index.js'
import { categories } from '../data/categories.js'
import { getAlternatives } from '../utils/alternatives.ts'
import { hostnameOf } from '../utils/url.ts'
import ResourceGrid from '../components/ResourceGrid'
import EmptyState from '../components/EmptyState'
import useDocumentTitle from '../hooks/useDocumentTitle.ts'

export default function AlternativesPage() {
  const { id } = useParams()
  const resource = getResource(id)

  const category = useMemo(
    () => (resource ? categories.find((c) => c.id === resource.category) : null),
    [resource],
  )

  const alternatives = useMemo(
    () => (resource ? getAlternatives(resource, resources, 18) : []),
    [resource],
  )

  useDocumentTitle(
    resource
      ? `Alternatives to ${resource.name} · OpenTrace`
      : 'Alternatives not found · OpenTrace',
  )

  if (!resource) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Resource not found"
          description="This resource is not in the directory, so there are no alternatives to show."
          action={
            <Link to="/explore" className="btn-primary">
              Explore the directory
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl animate-page-in px-4 py-10 sm:px-6">
      <Link
        to={`/resource/${resource.id}`}
        className="mb-6 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-faint transition-colors hover:text-ink"
      >
        <ArrowLeft size={13} /> Back to {resource.name}
      </Link>

      <header className="border-b border-line pb-8">
        <p className="mb-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-accent-soft">
          <Sparkles size={12} /> Alternatives
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
          Alternatives to {resource.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sub">
          {alternatives.length} similar {alternatives.length === 1 ? 'resource' : 'resources'} in the
          directory, ranked by shared subcategory, tags, and category. All links are hand-curated.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-faint">
          {category && (
            <Link to={`/category/${category.id}`} className="chip hover:text-ink">
              {category.name}
            </Link>
          )}
          <span className="chip normal-case">{hostnameOf(resource.url)}</span>
          <Link
            to={`/resource/${resource.id}`}
            className="inline-flex items-center gap-1 text-accent-soft transition-colors hover:text-accent"
          >
            View {resource.name} <ArrowRight size={12} />
          </Link>
        </div>
      </header>

      <section className="pt-8">
        <ResourceGrid
          resources={alternatives}
          emptyTitle="No alternatives yet"
          emptyDescription="This resource is the only entry in its subcategory so far. Check the full category for more."
        />
        <div className="mt-8">
          <Link to="/explore" className="btn-ghost">
            Browse the full directory
          </Link>
        </div>
      </section>
    </div>
  )
}

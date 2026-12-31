import {
  FACET_ORDER,
  FACET_LABELS,
  getTagsByFacet,
  getNarrowerTags,
  type TagEntry,
  type Facet,
} from '@/lib/taxonomy'
import { getTagCounts } from '@/lib/tags'

function TopicTile({ tag, count }: { tag: TagEntry; count: number }) {
  return (
    <a
      href={`/docs/topics/${tag.id}`}
      rel="nofollow"
      className="group block rounded-lg border border-slate-200 px-4 py-3 transition-colors hover:border-l-[3px] hover:border-l-blue-500 hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none dark:border-slate-700 dark:hover:bg-slate-800/50"
    >
      <span className="sr-only">
        {tag.prefLabel}, {count} {count === 1 ? 'page' : 'pages'}.{' '}
        {tag.scopeNote}
      </span>
      <span aria-hidden="true">
        <span className="flex items-center justify-between">
          <span className="font-medium text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {tag.prefLabel}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            ({count})
          </span>
        </span>
        {tag.scopeNote && (
          <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">
            {tag.scopeNote}
          </span>
        )}
      </span>
    </a>
  )
}

function FacetSection({
  facet,
  counts,
}: {
  facet: Facet
  counts: Map<string, number>
}) {
  const tags = getTagsByFacet(facet)
  // Get top-level tags only (no broader)
  const topLevel = tags.filter((t) => !t.broader)

  // Collect all tiles: top-level + their children, sorted by count descending
  const allTiles: { tag: TagEntry; count: number }[] = []
  for (const tag of topLevel) {
    const count = counts.get(tag.id) ?? 0
    allTiles.push({ tag, count })
    const children = getNarrowerTags(tag.id).filter((c) => c.facet === facet)
    for (const child of children) {
      allTiles.push({ tag: child, count: counts.get(child.id) ?? 0 })
    }
  }

  // Sort by count descending (most-populated first)
  allTiles.sort((a, b) => b.count - a.count)

  // Hide facets with zero total pages
  const totalPages = allTiles.reduce((sum, t) => sum + t.count, 0)
  if (totalPages === 0) return null

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
        {FACET_LABELS[facet]}
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {allTiles.map(({ tag, count }) => (
          <TopicTile key={tag.id} tag={tag} count={count} />
        ))}
      </div>
    </section>
  )
}

/**
 * The full topic list, grouped by facet. Server-rendered, so the topic links
 * are in the static HTML. Used by /docs/topics/ and /docs/topics/list/.
 */
export function TopicsFacetList() {
  const counts = getTagCounts()
  return (
    <nav aria-label="Documentation topics">
      {FACET_ORDER.map((facet) => (
        <FacetSection key={facet} facet={facet} counts={counts} />
      ))}
    </nav>
  )
}

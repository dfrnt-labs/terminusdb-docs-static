import { Metadata } from 'next'
import Link from 'next/link'
import { AbVariant } from '@/components/AbVariant'
import { TopicsTabBar } from '@/components/TopicsTabBar'
import { TopicsFacetList } from '@/components/TopicsFacetList'

export const metadata: Metadata = {
  title: 'Topics — TerminusDB Documentation',
  description:
    'Browse TerminusDB documentation by topic. Each topic collects all tutorials, guides, and reference pages about a single subject.',
  alternates: {
    canonical: '/docs/topics/',
  },
}

/** A/B test id, see src/config/ab-tests.json. */
const AB_TEST = 'topics-orientation'

/** Variant B: one clear next page per reader type. */
const ROLES: { who: string; href: string; label: string }[] = [
  {
    who: 'You want to know what TerminusDB is',
    href: '/docs/terminusdb-explanation/',
    label: 'What is TerminusDB?',
  },
  {
    who: 'You are a developer and want to try it',
    href: '/docs/get-started/',
    label: 'Get started in 10 minutes',
  },
  {
    who: 'You build AI agents or GraphRAG',
    href: '/docs/knowledge-graph-for-ai-agents/',
    label: 'Knowledge graph for AI agents',
  },
  {
    who: 'You need version control for your data',
    href: '/docs/knowledge-graph-database-version-control/',
    label: 'Version control for a knowledge graph',
  },
  {
    who: 'You compare graph databases',
    href: '/docs/terminusdb-vs-neo4j/',
    label: 'TerminusDB vs Neo4j',
  },
]

/** Variant B: the most-wanted tasks, as plain links. */
const TASKS: { href: string; label: string }[] = [
  { href: '/docs/branch-howto/', label: 'Branch your data' },
  {
    href: '/docs/knowledge-graph-diff/',
    label: 'Diff two versions of the graph',
  },
  {
    href: '/docs/time-travel-howto/',
    label: 'Query an earlier version (time travel)',
  },
  { href: '/docs/how-to-query-with-woql/', label: 'Query the graph with WOQL' },
  { href: '/docs/how-to-query-with-graphql/', label: 'Query with GraphQL' },
  { href: '/vector-search/', label: 'Add vector search' },
  {
    href: '/docs/install-terminusdb-as-a-docker-container/',
    label: 'Run TerminusDB with Docker',
  },
  { href: '/docs/ai-agent-setup/', label: 'Set up with an AI agent' },
]

/** Variant B: the Audience facet (reader level), moved up from the bottom. */
const LEVELS: { href: string; label: string }[] = [
  { href: '/docs/topics/beginner/', label: 'Beginner' },
  { href: '/docs/topics/intermediate/', label: 'Intermediate' },
  { href: '/docs/topics/advanced/', label: 'Advanced' },
]

const linkClass =
  'font-medium text-sky-600 hover:text-sky-700 hover:underline dark:text-sky-400 dark:hover:text-sky-300'

const h2Class = 'mb-3 text-xl font-semibold text-slate-900 dark:text-white'

/**
 * Topics index. Server-rendered (it used to call redirect(), which in a static
 * export leaves an empty page with a client-side redirect).
 */
export default function TopicsPage() {
  return (
    <main className="w-full max-w-4xl min-w-0 flex-auto px-4 py-16 lg:pr-0 lg:pl-8 xl:px-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Topics
        </h1>

        <AbVariant test={AB_TEST} variant="A">
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
            Browse documentation by topic. Each topic collects all tutorials,
            guides, and reference pages about a single subject.
          </p>
        </AbVariant>

        <AbVariant test={AB_TEST} variant="B">
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
            TerminusDB is a knowledge graph database with version control. You
            can branch, diff, merge and time travel your data, like code in Git.
            Pick your role below to find the right first page.
          </p>
        </AbVariant>
      </header>

      <AbVariant test={AB_TEST} variant="A">
        <TopicsTabBar activeRoute="topics" />
      </AbVariant>

      <AbVariant test={AB_TEST} variant="B">
        <section aria-labelledby="start-here" className="mb-10">
          <h2 id="start-here" className={h2Class}>
            Start here: pick your role
          </h2>
          <ul role="list" className="space-y-2">
            {ROLES.map((r) => (
              <li key={r.href} className="text-slate-700 dark:text-slate-300">
                {r.who}:{' '}
                <Link href={r.href} className={linkClass}>
                  {r.label} →
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            By level:{' '}
            {LEVELS.map((l, i) => (
              <span key={l.href}>
                {i > 0 && ' · '}
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </span>
            ))}
          </p>
        </section>

        <section aria-labelledby="common-tasks" className="mb-10">
          <h2 id="common-tasks" className={h2Class}>
            Common tasks
          </h2>
          <ul role="list" className="grid gap-2 sm:grid-cols-2">
            {TASKS.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className={linkClass}>
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <h2 className={h2Class}>All topics</h2>
        <TopicsTabBar
          activeRoute="topics"
          labels={{
            topics: 'All topics',
            graph: 'Topic map',
            selection: 'My selection',
            bookmarks: 'Saved pages',
          }}
        />
      </AbVariant>

      <div className="mt-8">
        <TopicsFacetList />
      </div>
    </main>
  )
}

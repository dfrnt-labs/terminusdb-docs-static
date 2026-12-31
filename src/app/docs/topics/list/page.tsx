import { Metadata } from 'next'
import { TopicsTabBar } from '@/components/TopicsTabBar'
import { TopicsFacetList } from '@/components/TopicsFacetList'

export const metadata: Metadata = {
  title: 'Topics List — TerminusDB Documentation',
  description:
    'Browse TerminusDB documentation by topic. Each topic collects all tutorials, guides, and reference pages about a single subject.',
  alternates: {
    canonical: '/docs/topics/list',
  },
}

export default function TopicsListPage() {
  return (
    <main className="w-full max-w-4xl min-w-0 flex-auto px-4 py-16 lg:pr-0 lg:pl-8 xl:px-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Topics
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
          Browse documentation by topic. Each topic collects all tutorials,
          guides, and reference pages about a single subject.
        </p>
      </header>

      <TopicsTabBar activeRoute="topics" />

      <TopicsFacetList />
    </main>
  )
}

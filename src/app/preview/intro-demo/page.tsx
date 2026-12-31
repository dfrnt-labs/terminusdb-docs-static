import type { Metadata } from 'next'

import { IntroCastPlayer } from './IntroCastPlayer'
import { transcript } from './transcript'

// Review page for the product intro demo. Not linked from anywhere, not in
// the sitemap, and not indexed.
export const metadata: Metadata = {
  title: 'Intro demo — review draft',
  robots: {
    index: false,
    follow: false,
  },
}

export default function IntroDemoPreviewPage() {
  return (
    <main className="max-w-5xl min-w-0 flex-auto px-4 py-12 sm:px-6 lg:pl-8 xl:px-16">
      <h1 className="mb-8 font-display text-2xl font-semibold text-slate-900 dark:text-white">
        Intro demo — review draft, not published
      </h1>
      <IntroCastPlayer src="/preview/intro-demo/intro.cast" />
      <pre className="mt-8 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
        <code>{transcript}</code>
      </pre>
    </main>
  )
}

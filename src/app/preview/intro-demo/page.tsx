import type { Metadata } from 'next'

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
      {/* Full-resolution GIF (1044×692), shown at 720 px so the text stays sharp. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/preview/intro-demo/intro-demo.gif"
        width={1044}
        height={692}
        alt="Terminal demo: terminusdb init, clone the star-wars database, create a dark-side branch, change Anakin Skywalker to the Dark Side, show the diff, apply it to main, add TerminusDB as an MCP server to Claude Code, and ask Claude which characters are on the dark side."
        style={{ maxWidth: 720 }}
        className="mx-auto block h-auto w-full rounded-lg"
      />
      <pre className="mt-8 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
        <code>{transcript}</code>
      </pre>
    </main>
  )
}

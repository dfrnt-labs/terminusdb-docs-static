import { CopyCommand } from '@/components/CopyCommand'
import { ScrollLink } from '@/components/ScrollLink'
import { TrackedLink } from '@/components/TrackedLink'
import { TERMINUSDB_DOCKER_RUN } from '@/lib/quickstart'

const TEST = 'docs-home-orientation'

const linkClass =
  'font-semibold text-sky-700 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300'
const cardClass =
  'rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900/60'
const h3Class = 'font-display text-lg text-slate-900 dark:text-white'
const smallClass = 'mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400'

type Item = { label: string; href: string }

function LinkList({ items }: { items: Item[] }) {
  return (
    <ul className="mt-3 space-y-1.5 text-sm">
      {items.map((item) => (
        <li key={item.href}>
          <ScrollLink href={item.href} className={linkClass}>
            {item.label}
          </ScrollLink>
        </li>
      ))}
    </ul>
  )
}

const readerTypes: { who: string; need: string; links: Item[] }[] = [
  {
    who: 'Evaluating',
    need: 'What is it? Is it for us?',
    links: [
      { label: 'TerminusDB explained', href: '/docs/terminusdb-explanation/' },
      { label: 'At a glance', href: '/docs/at-a-glance/' },
      { label: 'Pricing', href: '/pricing/' },
    ],
  },
  {
    who: 'Building with AI or GraphRAG',
    need: 'Give your agents versioned data.',
    links: [
      { label: 'Vector search', href: '/vector-search/' },
      { label: 'Versioned search quickstart', href: '/docs/versioned-search-quickstart/' },
      { label: 'AI agent setup', href: '/docs/ai-agent-setup/' },
    ],
  },
  {
    who: 'A developer (JSON, Python, JS)',
    need: 'Store and version JSON documents.',
    links: [
      { label: 'Version-controlled JSON', href: '/docs/version-controlled-json/' },
      { label: 'JSON diff and patch', href: '/docs/json-diff-and-patch/' },
      { label: 'Python and JS clients', href: '/docs/install-terminusdb-js-client/' },
    ],
  },
  {
    who: 'Modelling a knowledge graph',
    need: 'Design the schema and query it.',
    links: [
      { label: 'Knowledge graph database', href: '/docs/knowledge-graph-database/' },
      { label: 'Schema', href: '/docs/schema-reference-guide/' },
      { label: 'WOQL', href: '/docs/woql-explanation/' },
      { label: 'Datalog', href: '/docs/what-is-datalog/' },
    ],
  },
  {
    who: 'Running it in production',
    need: 'Install, secure and support it.',
    links: [
      { label: 'Docker install', href: '/docs/install-terminusdb-as-a-docker-container/' },
      { label: 'Kubernetes', href: '/docs/install-on-kubernetes/' },
      { label: 'Security', href: '/docs/security/' },
      { label: 'Talk to us', href: '/contact/?from=docs-home' },
    ],
  },
]

/**
 * Variant B of the docs home: an orientation page. Lives inside an
 * ab-variant block, so link clicks are sent as ab_cta_click with the block
 * name from data-block.
 */
export function DocsHomeOrientation() {
  return (
    <div className="not-prose space-y-8">
      <p className="text-base leading-7 text-slate-700 dark:text-slate-300" data-block="intro">
        TerminusDB is a knowledge graph database with version control for{' '}
        <ScrollLink href="/docs/knowledge-graph-database/" className={linkClass}>
          graphs
        </ScrollLink>{' '}
        and{' '}
        <ScrollLink href="/vector-search/" className={linkClass}>
          vectors
        </ScrollLink>
        . Your data changes, and most databases keep only the last version. TerminusDB keeps every
        change as a commit. You can see who changed what, go back, and try changes on a branch
        first.
      </p>

      <section data-block="get-started" aria-labelledby="dh-get-started" className={`${cardClass} border-sky-300 bg-sky-50/60 dark:border-sky-700 dark:bg-sky-950/30`}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 md:flex-1">
            <h2 id="dh-get-started" className={h3Class}>Get started</h2>
            <p className={smallClass}>Run TerminusDB with Docker. Then make your first branch and see the diff.</p>
            <div className="mt-3 max-w-xl">
              <CopyCommand command={TERMINUSDB_DOCKER_RUN} block="get-started" test={TEST} />
            </div>
          </div>
          <ScrollLink
            href="/docs/get-started/"
            className="inline-flex flex-none items-center justify-center rounded-full bg-sky-300 px-6 py-2.5 text-sm font-semibold text-slate-900 hover:bg-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500"
          >
            Get started
          </ScrollLink>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section data-block="tutorials" aria-labelledby="dh-tutorials" className={cardClass}>
          <h2 id="dh-tutorials" className={h3Class}>Learn by doing: Tutorials</h2>
          <p className={smallClass}>Step by step, from basic to advanced.</p>
          <LinkList
            items={[
              { label: 'Basic: your first 10 minutes', href: '/docs/get-started/' },
              { label: 'Basic topics', href: '/docs/topics/beginner/' },
              { label: 'Advanced topics', href: '/docs/topics/advanced/' },
              { label: 'All tutorials', href: '/docs/topics/tutorial/' },
            ]}
          />
        </section>
        <section data-block="reference" aria-labelledby="dh-reference" className={cardClass}>
          <h2 id="dh-reference" className={h3Class}>Look it up: Reference</h2>
          <p className={smallClass}>Exact syntax and options.</p>
          <LinkList
            items={[
              { label: 'WOQL', href: '/docs/woql-class-reference-guide/' },
              { label: 'GraphQL', href: '/docs/graphql-query-reference/' },
              { label: 'HTTP API', href: '/docs/http-documents-api/' },
              { label: 'Schema', href: '/docs/schema-reference-guide/' },
            ]}
          />
        </section>
      </div>

      <section data-block="clients" aria-labelledby="dh-clients">
        <h2 id="dh-clients" className={h3Class}>Clients</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className={cardClass}>
            <p className="font-semibold text-slate-900 dark:text-white">TypeScript and JavaScript</p>
            <div className="mt-2">
              <CopyCommand command="npm install terminusdb" block="client-typescript" test={TEST} />
            </div>
            <p className="mt-3 text-sm">
              <ScrollLink href="/docs/connect-with-the-javascript-client/" className={linkClass}>
                TypeScript client quickstart
              </ScrollLink>
            </p>
          </div>
          <div className={cardClass}>
            <p className="font-semibold text-slate-900 dark:text-white">Python</p>
            <div className="mt-2">
              <CopyCommand command="pip install terminusdb-client" block="client-python" test={TEST} />
            </div>
            <p className="mt-3 text-sm">
              <ScrollLink href="/docs/connect-with-python-client/" className={linkClass}>
                Python client quickstart
              </ScrollLink>
            </p>
          </div>
        </div>
      </section>

      <section data-block="what" aria-labelledby="dh-what">
        <h2 id="dh-what" className={h3Class}>What you get</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <li>
            <strong>Graph and documents.</strong> Store JSON documents that link to each other. Query
            them as a graph with{' '}
            <ScrollLink href="/docs/woql-explanation/" className={linkClass}>WOQL</ScrollLink>,{' '}
            <ScrollLink href="/docs/graphql-basics/" className={linkClass}>GraphQL</ScrollLink> or{' '}
            <ScrollLink href="/docs/what-is-datalog/" className={linkClass}>Datalog</ScrollLink>.
          </li>
          <li>
            <strong>Version control.</strong> Branch, diff, merge and time travel, like git, but for
            data.{' '}
            <ScrollLink href="/docs/knowledge-graph-database-version-control/" className={linkClass}>
              Version control explained
            </ScrollLink>
            .
          </li>
          <li>
            <strong>Open source. Self-host or cloud.</strong> Run it in Docker in a few minutes, or
            use{' '}
            <ScrollLink href="/docs/cloud/" className={linkClass}>TerminusDB Cloud</ScrollLink>.
          </li>
        </ul>
      </section>

      <section data-block="read-next" aria-labelledby="dh-read-next">
        <h2 id="dh-read-next" className={h3Class}>Where to read next: pick what fits you</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">I am…</th>
                <th scope="col" className="px-4 py-2 font-semibold">Start here</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {readerTypes.map((row) => (
                <tr key={row.who} className="align-top">
                  <th scope="row" className="w-2/5 px-4 py-3 font-normal">
                    <span className="font-semibold text-slate-900 dark:text-white">{row.who}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{row.need}</span>
                  </th>
                  <td className="px-4 py-3">
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                      {row.links.map((l) => (
                        <li key={l.href}>
                          <ScrollLink href={l.href} className={linkClass}>{l.label}</ScrollLink>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <nav data-block="footer-strip" aria-label="More docs links" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-700">
        <ScrollLink href="/docs/topics/" className={linkClass}>All topics</ScrollLink>
        <ScrollLink href="/docs/whats-new/" className={linkClass}>What&apos;s new</ScrollLink>
        <TrackedLink href="https://discord.gg/GZ5gaCmBHc" className={linkClass}>Discord</TrackedLink>
        <TrackedLink href="https://github.com/terminusdb/terminusdb" className={linkClass}>GitHub</TrackedLink>
      </nav>
    </div>
  )
}

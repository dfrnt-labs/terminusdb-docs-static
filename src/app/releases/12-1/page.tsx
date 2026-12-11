import type { Metadata } from 'next'

import { NewsletterSignup } from '@/components/NewsletterSignup'
import { SiteSection, SectionHeading, BentoGrid, LeadPanel } from '@/components/site/marketing'
import { TrackedLink } from '@/components/TrackedLink'

import { siteMetadata } from '@/lib/site-metadata'

export const metadata: Metadata = siteMetadata({
  title: 'TerminusDB 12.1 release — hybrid vector search and parallel writes',
  description: 'Follow the TerminusDB 12.1 release candidate: hybrid vector search, Rust server foundation, parallel-workload write improvements, subscriptions, MCP and release hardening.',
  path: '/releases/12-1/',
})

export default function Release121Page() {
  return <>
    <SiteSection className="border-t-0">
      <SectionHeading as="h1" eyebrow="Release candidate" title="TerminusDB 12.1">
        <p>12.1 is the vector-search release. It also moves the web-server foundation to Rust, improves writes under parallel workloads, and adds subscriptions, MCP, dashboards and JSON Schema rendering.</p>
        <p className="mt-3">The release candidate is not yet generally available. Subscribe below to hear when the final release lands and when important release-candidate changes ship.</p>
      </SectionHeading>
      <div className="mt-8 flex flex-wrap gap-3">
        <TrackedLink href="/docs/releases/12-1-changelog/" className="inline-flex items-center rounded-lg bg-sky-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-200">Read the mirrored release notes</TrackedLink>
        <TrackedLink href="/docs/ai-agent-setup/" className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">Try the 12.1 quickstart</TrackedLink>
      </div>
    </SiteSection>
    <SiteSection dark>
      <SectionHeading eyebrow="What ships" title="The 12.1 shape" />
      <BentoGrid items={[
        { title: 'Hybrid search built in', body: 'VectorLink 2.0 brings full-text and vector search into the versioned database workflow.', href: '/docs/versioned-search/', cta: 'Explore versioned search', large: true },
        { title: 'Rust server foundation', body: 'The new foundation improves concurrency and enables the live-query work behind subscriptions.', href: '/docs/releases/12-1-changelog/#v12-1-0-rc1', cta: 'Read rc1 notes' },
        { title: 'GraphQL subscriptions', body: 'Server-sent events let applications follow document changes without polling.', href: '/docs/graphql-subscriptions/', cta: 'Read the subscriptions guide' },
        { title: 'Local MCP server', body: 'Agents can inspect and operate a local TerminusDB through the Model Context Protocol.', href: '/docs/releases/12-1-changelog/#v12-1-0-rc1', cta: 'Read the MCP notes' },
        { title: 'Built-in dashboard is back', body: 'A new `/dashboard`, plus `/app/admin` for the Admin Console and `/app/data` for indexing, data processing and the data modeller. On by default.', href: '/docs/releases/12-1-changelog/#v12-1-0-rc1', cta: 'Read the dashboard notes' },
        { title: 'Release hardening', body: 'Later candidates strengthen migration, raw JSON reads, atomic commit readiness, rebase conflicts, indexing and document streams.', href: '/docs/releases/12-1-changelog/', cta: 'Read the full changelog', large: true },
      ]} />
    </SiteSection>
    <SiteSection>
      <div className="max-w-3xl">
        <SectionHeading eyebrow="Release updates" title="Get notified when 12.1 is final">
          <p>One low-volume list for TerminusDB release and security news. No product spam.</p>
        </SectionHeading>
        <div className="mt-6"><NewsletterSignup consentCheckboxId="chk-release-121-newsletter-consent" joinButtonId="btn-release-121-newsletter-join" /></div>
      </div>
    </SiteSection>
    <SiteSection><LeadPanel intent="release_12_1" title="Validate 12.1 for production"><p>Tell us what workload you want to run, whether vector search is involved, and which deployment constraints matter.</p></LeadPanel></SiteSection>
  </>
}

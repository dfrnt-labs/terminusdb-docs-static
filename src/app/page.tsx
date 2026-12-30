import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { buttonClass } from '@/components/Button'
import { Hero } from '@/components/Hero'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { SiteSection, SectionHeading, BentoGrid, DeploymentOptions, SiteFaq } from '@/components/site/marketing'
import { TrackedLink } from '@/components/TrackedLink'
import { TERMINUSDB_DOCKER_RUN } from '@/lib/quickstart'
import { siteMetadata } from '@/lib/site-metadata'

export const metadata: Metadata = siteMetadata({
  title: 'TerminusDB — Knowledge Graph Database with Version Control',
  description: 'TerminusDB is the open-source knowledge graph database with git-like version control for graphs and vectors. Branch, merge, diff and hybrid search any commit.',
  path: '/',
})

const faqSchema: Array<[string, string]> = [
  ['Is TerminusDB open source?','Yes. The database core is open source and can be self-hosted. Commercial work focuses on enterprise deployment, support and managed paths.'],
  ['What is new in 12.1?','The 12.1.0-rc series introduces hybrid full-text/vector search, a Rust web-server foundation, multi-worker write improvements, GraphQL subscriptions, MCP, admin/data dashboards and JSON Schema rendering, then hardens raw JSON reads, atomic commits, migration, rebase/merge behavior, indexing and document streaming.'],
  ['Can graph and vector search be versioned together?','Yes. TerminusDB positions graph, documents and vector indexes inside the same commit-oriented model, so search state can follow branch history.'],
  ['How do we buy enterprise support?','Use the contact form and describe the deployment, data model and operational constraints. The team can review fit without requiring a cloud migration.'],
]
const faq: Array<[string, ReactNode]> = [
  ...faqSchema.slice(0, 3),
  ['How do we buy enterprise support?',<>Use the <TrackedLink href="/contact/?intent=enterprise&from=home-faq" className="font-semibold text-sky-600 dark:text-sky-300">contact form</TrackedLink> and describe the deployment, data model and operational constraints. The team can review fit without requiring a cloud migration.</>],
]

export default function HomePage() {
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqSchema.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'TerminusDB', url: 'https://terminusdb.com/' },
  ]
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <Hero />
    <SiteSection>
      <SectionHeading eyebrow="TerminusDB 12.1 RC" title="Versioned operational knowledge, now even harder to break">
        <p>12.1 is a platform release: hybrid vector search arrives, parallel workloads writing to the same data product get up to a 20× performance boost, and the web-server foundation moves to Rust.</p><p className="mt-3">The release candidate also adds new functionality such as GraphQL subscriptions, pub/sub capabilities, a local MCP server, new admin and data dashboards with a built-in data modeller, and adds endpoints to render schema as JSON Schema.</p>
        <p className="mt-3">On the correctness side, we’re making schema migration fully supported, raw verbatim JSON (without IDs by default), ACID properties verification (committed Alice/Jepsen tests), explicit rebase conflict resolution and more responsive document streams, support for dates and duration in Planck timescale resolution (10^-44 seconds) from the start to end of the universe with high resolution ISO 8601 support.</p>
      </SectionHeading>
      <BentoGrid items={[
        { title: 'Explicit rebase conflict resolution', body: 'Choose error, ours, theirs or merge behavior, including per-document selections through the API and CLI.', href: '/docs/releases/12-1-changelog/#v12-1-0-rc6', cta: 'Read the mirrored release notes', large: true },
        { title: 'Branch, diff and merge', body: 'Git-like workflows apply to graph and document data, with visible history instead of destructive overwrite.', href: '/docs/graph-database-with-git-like-version-control/' },
        { title: 'Graph, documents and vectors', body: 'Model relationships, store documents and index embeddings in one commit-oriented database.', href: '/product/', large: true },
        { title: 'Hybrid search per commit', body: 'Vectorlink indexing follows branch state, with release-candidate hardening for retries, disconnects and startup delays.', href: '/vector-search/', cta: 'Explore vector search', secondaryHref: '/docs/versioned-search-history/', secondaryCta: 'Read versioned search history' },
        { title: 'Time travel and audit', body: 'Read prior commits and explain how state emerged rather than reconstructing history from logs.', href: '/docs/graph-database-with-time-travel-queries/' },
        { title: 'Open source and self-hosted', body: 'Run locally or in production infrastructure you control, then involve the maintainers when operational risk justifies it.', href: '/pricing/' },
      ]} />
    </SiteSection>
    <SiteSection dark>
      <SectionHeading eyebrow="Use cases" title="Built for data whose history matters">
        <p>Start with the problem, not the database feature list.</p>
      </SectionHeading>
      <BentoGrid items={[
        { title:'AI agents and GraphRAG', body:'Ground agents in versioned entities, relationships and provenance instead of disconnected chunks.', href:'/docs/knowledge-graph-for-ai-agents/' },
        { title:'Regulated reference data', body:'Track who changed controlled vocabularies and reference models, when, and through which branch.', href:'/docs/ontology-versioning/' },
        { title:'Digital Product Passport', body:'Version product identifiers, materials, relationships and evidence across a supply chain without pretending compliance is automatic.', href:'/contact/?intent=product&from=home-usecase-dpp', event:'contact_cta', eventProps:{ placement:'home-usecase-dpp', intent:'product' } },
        { title:'Research and human history', body:'Preserve provenance and competing interpretations in a queryable knowledge graph.', href:'/blog/human-history-knowledge-graph/' },
      ]} />
    </SiteSection>
    <SiteSection>
      <SectionHeading eyebrow="Deployment" title="Three ways to run it"><p>Choose the operating model before choosing a commercial path.</p></SectionHeading>
      <DeploymentOptions />
    </SiteSection>
    <SiteSection id="quickstart">
      <SectionHeading eyebrow="Quickstart" title="From zero to a versioned database in minutes"><p>Run TerminusDB locally, then branch, commit, diff and query real data. You can begin with plain JSON and adopt stronger semantics as the model matures.</p></SectionHeading>
      <div className="mt-8 grid gap-4 md:grid-cols-3">{[
        ['JSON documents, natively','Store JSON objects as documents in a knowledge graph. There is no object-mapping ceremony before the first write.'],
        ['Raw JSON API for a fast start','Use the document API directly to create, read, update and query JSON while learning the database workflow.'],
        ['Strong schema when you need it','Add types, cardinality, relationships and RDF-based knowledge-graph semantics when the model needs the full database strength.'],
      ].map(([title,body]) => <div key={title} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800 dark:bg-slate-900/60"><h3 className="font-semibold text-slate-950 dark:text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p></div>)}</div>
      <div className="mt-8 overflow-x-auto rounded-2xl bg-slate-950 p-6 font-mono text-sm text-sky-100 shadow-xl"><pre>{TERMINUSDB_DOCKER_RUN}</pre></div>
      <div className="mt-5 flex flex-col gap-2 text-sm"><TrackedLink id="btn-home-quickstart-docs" href="/docs/get-started/" className="inline-block font-semibold text-sky-600 dark:text-sky-300">Open the quickstart →</TrackedLink><TrackedLink href="/docs/quickstart-example/" className="inline-block text-slate-600 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300">Open the longer example →</TrackedLink></div>
    </SiteSection>
    <SiteSection>
      <SectionHeading eyebrow="Origin" title="Maintained by the Gettier team, built together with the team behind Seshat."><p>TerminusDB grew out of serious research and operational knowledge-graph work. Gettier continues that maintainer tradition with a focus on decisions you can defend: traceable models, deterministic answers and governed record-to-report workflows.</p></SectionHeading>
      <TrackedLink href="https://gettier.ai/?utm_source=terminusdb" className="mt-6 inline-block text-sm font-semibold text-sky-600 dark:text-sky-300">Learn about Gettier</TrackedLink>
    </SiteSection>
    <SiteSection><SectionHeading eyebrow="FAQ" title="Common questions" /><SiteFaq items={faq} /></SiteSection>
    <SiteSection id="community"><SectionHeading eyebrow="Community" title="Open source from the start"><p>Follow development, read the docs, and hear when 12.1 reaches final release.</p></SectionHeading><div className="mt-8 flex max-w-4xl flex-col gap-5 sm:flex-row sm:items-start"><TrackedLink id="btn-home-opensource-star-github" href="https://github.com/terminusdb/terminusdb" className={buttonClass('secondary-outline', 'sm', 'inline-flex items-center justify-center')}>Star on GitHub</TrackedLink><div className="w-full max-w-xl flex-1"><NewsletterSignup /></div></div></SiteSection>
    <SiteSection dark><div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><h2 className="font-display text-3xl font-medium">Build with history. Buy with clarity.</h2><p className="mt-2 text-slate-300">Start locally, or talk to the maintainers about enterprise deployment.</p></div><div className="flex gap-3"><TrackedLink id="btn-home-closing-quickstart" href="/docs/get-started/" className="inline-flex items-center rounded-xl border border-white/35 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/10">Quickstart</TrackedLink><TrackedLink id="btn-home-closing-contact" href="/contact/?intent=enterprise&from=home-closing" className="inline-flex items-center rounded-xl bg-sky-300 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-200">Talk to us</TrackedLink></div></div></SiteSection>
  </>
}

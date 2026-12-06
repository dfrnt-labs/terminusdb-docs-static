import type { Metadata } from 'next'
import { SiteSection, SectionHeading, BentoGrid, DeploymentOptions, LeadPanel } from '@/components/site/marketing'

export const metadata: Metadata = { title: 'TerminusDB Product', description: 'Explore the versioned knowledge graph database: graph, documents, vectors, branching, merging, audit and deployment control.', alternates: { canonical: '/product/' } }

export default function ProductPage() {
  return <>
    <SiteSection className="border-t-0"><SectionHeading eyebrow="Product" title="One database for connected data and its history"><p>TerminusDB combines documents, knowledge-graph relationships, version control and vector indexing so teams can branch, merge, diff and hybrid search any commit.</p></SectionHeading></SiteSection>
    <SiteSection><SectionHeading eyebrow="12.1 release candidate" title="What the 12.1.0-rc series adds"><p>The 12.1.0-rc series introduces VectorLink 2.0 hybrid full-text and vector search, moves the web server foundation to Rust, improves write throughput when multiple elaboration workers are available, adds GraphQL subscriptions, a local MCP server, admin/data dashboards and JSON Schema rendering. Later candidates strengthen schema migration, raw JSON reads, atomic commit readiness, explicit rebase conflict resolution, vector indexing resilience and large document-stream responsiveness.</p></SectionHeading><BentoGrid items={[
      {title:'Rebase conflict policies',body:'Rebase accepts error, ours, theirs and merge modes, with per-document selections in the API and CLI.',href:'https://github.com/terminusdb/terminusdb/releases',large:true},
      {title:'Clearer merge behavior',body:'Divergent writes no longer union implicitly; changed documents merge three-way per replayed commit and conflicts identify the document path.'},
      {title:'Content-addressed JSON',body:'ValueHash keys handle sys:JSON payloads and canonicalize Set fields so distinct payloads do not collide.'},
      {title:'Hybrid search arrives',body:'VectorLink 2.0 introduces built-in full-text and vector search, with branch-aware indexing and later release-candidate hardening.',large:true},
      {title:'Writes and indexing scale better',body:'Parallel and sequential write paths improve with multiple workers, while multi-process indexing avoids starving ordinary requests.'},
      {title:'Responsive document streams',body:'Large result streams use request-local resources so slow clients do not starve ordinary reads.'},
    ]} /></SiteSection>
    <SiteSection dark><SectionHeading eyebrow="Capabilities" title="The product structure, not a feature fog"/><BentoGrid items={[
      {title:'Document graph',body:'Schema-driven JSON documents with relationships, identifiers and graph semantics.',href:'/docs/documents-explanation/'},
      {title:'Version control',body:'Branch, commit, diff, merge, rebase and time travel are database primitives.',href:'/docs/use-the-collaboration-features/'},
      {title:'Vector and hybrid search',body:'Index embeddings beside the transactional graph and keep search state aligned with commits.',href:'/docs/versioned-search/'},
      {title:'APIs and clients',body:'Use HTTP, GraphQL, WOQL and TypeScript, Python or Rust clients.',href:'/docs/connect-with-the-javascript-client/'},
    ]} /></SiteSection>
    <SiteSection><SectionHeading eyebrow="Deployment" title="Run it your way"/><DeploymentOptions /></SiteSection>
    <SiteSection><LeadPanel intent="product" title="Discuss the product fit"><p>Tell us what you model, which history semantics matter, and whether graph plus vector search is part of the requirement.</p></LeadPanel></SiteSection>
  </>
}

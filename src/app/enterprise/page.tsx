import type { Metadata } from 'next'
import { siteMetadata } from '@/lib/site-metadata'
import { SiteSection, SectionHeading, BentoGrid, DeploymentOptions, LeadPanel, SiteFaq } from '@/components/site/marketing'

export const metadata: Metadata = siteMetadata({ title: 'Enterprise support and deployment — TerminusDB', description: 'Deploy TerminusDB for enterprise knowledge graphs with version control, auditability, deployment review and maintainer support.', path: '/enterprise/' })
const faq: Array<[string,string]> = [
  ['Can TerminusDB stay in our infrastructure?','Yes. Enterprise conversations can center on self-managed deployment where your team keeps infrastructure control.'],
  ['What makes it enterprise relevant?','Auditability, immutable history, controlled collaboration, deployment flexibility, backup and observability documentation, and direct access to maintainers.'],
  ['How do we validate fit?','Start with a deployment review covering the data model, operational constraints, integration path and required enterprise capabilities.'],
]
export default function EnterprisePage() {
  return <>
    <SiteSection className="border-t-0"><SectionHeading as="h1" eyebrow="Enterprise" title="Versioned knowledge graphs for systems that must explain themselves"><p>Enterprise use cases need more than a graph query engine: controlled change, auditability, deployment discipline and a path to expert review.</p></SectionHeading></SiteSection>
    <SiteSection dark><SectionHeading eyebrow="Fit" title="Why enterprises evaluate TerminusDB"/><BentoGrid items={[
      {title:'Immutable operational memory',body:'Commits preserve what changed and let teams inspect prior states instead of reconstructing history after the fact.',href:'/docs/audit-tutorial/'},
      {title:'Controlled collaboration',body:'Branching, diff, merge and rebase support review-oriented data workflows.',href:'/docs/change-request-workflows/'},
      {title:'Deployment control',body:'Run in containers, Kubernetes or your own production environment and keep operational ownership explicit.',href:'/docs/self-hosted-installation/'},
      {title:'Operational capabilities',body:'Enterprise documentation covers backup and restore, configuration, observability and specialized document formats.',href:'/docs/enterprise/'},
    ]} /></SiteSection>
    <SiteSection><SectionHeading eyebrow="12.1 RC" title="A stronger foundation for collaborative production data"><p>12.1.0-rc introduces hybrid vector/full-text search, a Rust web-server foundation and multi-worker write improvements, then hardens atomic commit readiness, rebase conflict handling, merge semantics, indexing and document streaming. These are release-candidate capabilities and should be validated against your deployment before production adoption.</p></SectionHeading></SiteSection>
    <SiteSection><SectionHeading eyebrow="Deployment" title="Enterprise does not have to mean giving up control"/><DeploymentOptions /></SiteSection>
    <SiteSection><SectionHeading eyebrow="Maintainers" title="Commercial work is led by Gettier"><p>Gettier builds software for decisions you can defend: traceable models, deterministic answers and governed record-to-report workflows. TerminusDB is part of that maintainer ecosystem.</p><p className="mt-3"><a className="font-semibold text-sky-600 dark:text-sky-300" href="https://gettier.ai/?utm_source=terminusdb">Learn about Gettier</a></p></SectionHeading></SiteSection>
    <SiteSection><SectionHeading eyebrow="FAQ" title="Enterprise questions"/><SiteFaq items={faq} /></SiteSection>
    <SiteSection><LeadPanel intent="enterprise" title="Start an enterprise deployment review"><p>Share the use case, data governance requirements, deployment constraints and whether vector search or change workflows are central.</p></LeadPanel></SiteSection>
  </>
}

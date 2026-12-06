import type { Metadata } from 'next'
import { siteMetadata } from '@/lib/site-metadata'
import { SiteSection, SectionHeading, DeploymentOptions, LeadPanel, SiteFaq } from '@/components/site/marketing'

export const metadata: Metadata = siteMetadata({ title: 'TerminusDB pricing — open source, enterprise and cloud options', description: 'Choose open-source self-hosting, enterprise self-managed support, or the managed and Azure path for TerminusDB.', path: '/pricing/' })
const faq: Array<[string,string]> = [
  ['Is self-hosting free?','Yes. The open-source database can be self-hosted under its open-source license. Operational responsibility stays with your team.'],
  ['Is there a fixed enterprise price?','Enterprise pricing depends on deployment shape, operational risk, support expectations and the work required. The first step is a technical conversation.'],
  ['Is managed cloud generally available?','TerminusDB already runs under commercial agreements on production workloads. It can be deployed from the Azure Marketplace as a private offer, and AWS deployment is available to commercial design partners for the new cloud service. The new TerminusDB Cloud offering is not generally available yet; we continuously invite design partners.'],
]
export default function PricingPage() {
  return <>
    <SiteSection className="border-t-0"><SectionHeading as="h1" eyebrow="Pricing" title="Start open source. Pay when operational risk justifies it."><p>TerminusDB does not force every team into a managed service. Choose the operating model first, then decide whether maintainer support or a managed path is the rational purchase.</p></SectionHeading></SiteSection>
    <SiteSection><SectionHeading eyebrow="Options" title="Three ways to run TerminusDB"/><DeploymentOptions /></SiteSection>
    <SiteSection><SectionHeading eyebrow="Buying logic" title="When each path fits"/><div className="mt-8 grid gap-4 md:grid-cols-3">{[
      ['Self-host','Best when your team can operate the database, upgrades, backups and incident response independently.'],
      ['Enterprise self-managed','Best when control stays in your infrastructure but design review, deployment review or expert support reduces risk.'],
      ['Managed / Azure','Best when outsourcing operations matters more than infrastructure control, and the current preview path matches your timeline.'],
    ].map(([t,b]) => <div key={t} className="rounded-2xl border border-slate-200 p-6 dark:border-slate-800"><h3 className="font-semibold text-slate-950 dark:text-white">{t}</h3><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{b}</p></div>)}</div></SiteSection>
    <SiteSection><SectionHeading eyebrow="FAQ" title="Pricing questions"/><SiteFaq items={faq} /></SiteSection>
    <SiteSection><LeadPanel intent="pricing" title="Price the right deployment, not a generic tier"><p>Describe your data size, deployment constraints, expected usage and timeline. We can discuss the smallest operating model that meets the requirement.</p></LeadPanel></SiteSection>
  </>
}

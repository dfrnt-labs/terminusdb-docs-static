import type { ReactNode } from 'react'
import clsx from 'clsx'

import { LeadForm } from '@/components/LeadForm'
import { ScrollLink } from '@/components/ScrollLink'
import { TrackedLink } from '@/components/TrackedLink'
import type { EventProps } from '@/lib/analytics'

export function SiteSection({ id, dark, children, className }: { id?: string; dark?: boolean; children: ReactNode; className?: string }) {
  return <section id={id} className={clsx('border-t border-slate-200 dark:border-slate-800', dark ? 'bg-slate-950 text-white' : 'bg-white dark:bg-slate-950', className)}><div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">{children}</div></section>
}

export function SectionHeading({ eyebrow, title, as: Heading = 'h2', children }: { eyebrow?: string; title: string; as?: 'h1' | 'h2'; children?: ReactNode }) {
  return <div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400">{eyebrow}</p><Heading className="mt-2 font-display text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl dark:text-white">{title}</Heading>{children && <div className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-300">{children}</div>}</div>
}

export function BentoGrid({ items }: { items: Array<{ title: string; body: string; href?: string; cta?: string; secondaryHref?: string; secondaryCta?: string; event?: string; eventProps?: EventProps; large?: boolean }> }) {
  return <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => {
    const inner = <><h3 className="font-display text-xl font-medium text-slate-950 dark:text-white">{item.title}</h3><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.body}</p>{item.href && <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-600 dark:text-sky-300">{item.cta ?? 'Learn more'} {item.href.startsWith('http') ? <span aria-label="external link" title="External link">↗</span> : <span aria-hidden="true">→</span>}</span>}</>;
    const cls = clsx('rounded-2xl border border-slate-200 bg-slate-50 p-5 transition sm:p-6 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/5 dark:border-slate-800 dark:bg-slate-900/70', item.large && 'sm:col-span-2 lg:row-span-2');
    if (!item.href) return <div key={item.title} className={cls}>{inner}</div>
    if (item.secondaryHref) {
      return <div key={item.title} className={cls}><ScrollLink href={item.href} className="block">{inner}</ScrollLink><ScrollLink href={item.secondaryHref} className="mt-3 inline-block text-sm font-semibold text-slate-600 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300">{item.secondaryCta ?? 'Learn more'} →</ScrollLink></div>
    }
    if (item.event) return <TrackedLink key={item.title} href={item.href} event={item.event} eventProps={item.eventProps} className={cls}>{inner}</TrackedLink>
    return <ScrollLink key={item.title} href={item.href} className={cls}>{inner}</ScrollLink>
  })}</div>
}

export function DeploymentOptions() {
  const options = [
    ['Open source self-host','Run the Apache-2.0 database on your own infrastructure. Start with Docker and keep full operational control, optionally with our support.','Start the quickstart','/docs/get-started/'],
    ['Enterprise self-managed','Keep deployment control while working with the maintainers on architecture, operations and adoption.','Talk about enterprise','/contact/?intent=enterprise&from=enterprise-bottom'],
    ['Managed and Azure path','Follow the managed-cloud and Azure Marketplace path as it opens, join as design partner for immediate access!','Register interest','/contact/?intent=azure_waitlist&from=pricing-bottom'],
  ] as const
  return <div className="mt-8 grid gap-4 lg:grid-cols-3">{options.map(([title, body, cta, href]) => <div key={title} className="rounded-2xl border border-slate-200 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/60"><h3 className="font-display text-xl font-medium text-slate-950 dark:text-white">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p><TrackedLink href={href} className="mt-5 inline-block text-sm font-semibold text-sky-600 dark:text-sky-300">{cta} →</TrackedLink></div>)}</div>
}

export function LeadPanel({ intent, title = 'Talk to the TerminusDB team', children }: { intent: string; title?: string; children?: ReactNode }) {
  return <div className="grid gap-8 lg:grid-cols-[1fr_38rem] lg:items-start"><div><h2 className="font-display text-3xl font-medium tracking-tight text-slate-950 dark:text-white">{title}</h2><div className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-300">{children ?? <p>Tell us what you are building, how you plan to deploy it, and what you need to validate next.</p>}</div></div><LeadForm intent={intent} /></div>
}

export function SiteFaq({ items }: { items: Array<[string, ReactNode]> }) {
  return <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">{items.map(([q, a]) => <details key={q} className="group p-5"><summary className="cursor-pointer font-semibold text-slate-900 group-open:text-sky-600 dark:text-white dark:group-open:text-sky-300">{q}</summary><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{a}</p></details>)}</div>
}

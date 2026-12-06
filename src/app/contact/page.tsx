import type { Metadata } from 'next'

import { siteMetadata } from '@/lib/site-metadata'
import { LeadForm } from '@/components/LeadForm'
import { DEFAULT_CONTACT_INTENT } from '@/lib/contact-form-config'

export const metadata: Metadata = siteMetadata({
  title: 'Contact — TerminusDB',
  description: 'Talk to the TerminusDB team about graph and vector databases, enterprise support, and your project.',
  path: '/contact/',
})

export default function ContactPage() {
  return (
    <main className="min-w-0 max-w-2xl flex-auto px-4 py-16 sm:px-6 lg:pl-8 xl:px-16">
      <h1 className="font-display text-4xl font-medium tracking-tight text-slate-900 dark:text-white">
        Talk to the TerminusDB team
      </h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        Tell us what you are building and how we can help.
      </p>
      <LeadForm intent={DEFAULT_CONTACT_INTENT} className="mt-8" />
    </main>
  )
}

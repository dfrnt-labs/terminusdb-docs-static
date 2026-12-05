import type { Metadata } from 'next'
import Link from 'next/link'

import { ThanksConversion } from '@/components/contact/ThanksConversion'

export const metadata: Metadata = {
  title: 'Thanks — TerminusDB',
  description: 'Thanks for contacting the TerminusDB team.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function ContactThanksPage() {
  return (
    <main className="min-w-0 max-w-2xl flex-auto px-4 py-16 text-center sm:px-6 lg:pl-8 xl:px-16">
      <ThanksConversion />
      <div className="relative mb-8 inline-block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cowduck-lost.webp"
          alt="CowDuck reading a map"
          width="320"
          height="596"
          decoding="async"
          className="h-auto w-32 sm:w-36"
        />
        <div className="absolute top-2 -right-14 rotate-6 rounded-2xl rounded-bl-sm border-2 border-sky-300 bg-white px-3 py-1 font-display text-lg font-semibold text-slate-900 shadow-lg sm:-right-16 dark:border-sky-400 dark:bg-slate-800 dark:text-white">
          Got it!
        </div>
      </div>
      <h1 className="font-display text-4xl font-medium tracking-tight text-slate-900 dark:text-white">
        Thanks, we got your message.
      </h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        We reply within 1–2 working days.
      </p>
      <p className="mt-8 text-slate-600 dark:text-slate-300">
        <Link href="/docs/" className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400">
          Read the documentation
        </Link>{' '}
        or{' '}
        <Link href="/" className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400">
          go back home
        </Link>
        .
      </p>
    </main>
  )
}

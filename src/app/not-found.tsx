import { ScrollLink } from '@/components/ScrollLink'
import { AnalyticsEvent } from '@/components/AnalyticsEvent'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'TerminusDB Page Not Found',
  description: 'TerminusDB 404 Page Not Found page, hope you find what you are looking for at our other pages and through the base homepage',
  metadataBase: new URL('https://terminusdb.com'),
  alternates: {
    canonical: '/404/',
  },
}

export default function NotFound() {
  return (
    <div className="max-w-2xl min-w-0 flex-auto px-4 py-16 lg:max-w-none lg:pr-0 lg:pl-8 xl:px-16">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="relative mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/cowduck-lost.webp"
            alt="CowDuck looking lost while reading a map"
            width="320"
            height="596"
            decoding="async"
            className="h-auto w-32 sm:w-36"
          />
          <div className="absolute top-2 -right-14 rotate-6 rounded-2xl rounded-bl-sm border-2 border-sky-300 bg-white px-3 py-1 font-display text-lg font-semibold text-slate-900 shadow-lg sm:-right-16 dark:border-sky-400 dark:bg-slate-800 dark:text-white">
            404?
          </div>
        </div>
        <h1 className="font-display text-3xl tracking-tight text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
          CowDuck looked everywhere, but this page is not here. Search the
          docs, or go back home.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/search/"
            className="rounded-full bg-sky-300 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-sky-200 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500"
          >
            Search the docs
          </a>
          <ScrollLink
            href="/"
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Go back home
          </ScrollLink>
        </div>
      </div>
      <AnalyticsEvent event="404" />
    </div>
  )
}

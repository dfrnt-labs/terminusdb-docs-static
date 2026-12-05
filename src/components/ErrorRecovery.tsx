'use client'

import { useEffect } from 'react'

import { trackEvent } from '@/lib/analytics'
import { isChunkLoadError, reloadOnceForChunkError } from '@/lib/chunk-error'

const COW_DUCK_SRC = '/images/cowduck-lost.webp'

type ErrorRecoveryProps = {
  error: Error & { digest?: string }
  reset: () => void
  boundary: 'app' | 'global'
}

export function ErrorRecovery({ error, reset, boundary }: ErrorRecoveryProps) {
  useEffect(() => {
    trackEvent('docs_client_error', {
      boundary,
      chunk_load: isChunkLoadError(error),
      error_digest: error.digest || '',
      error_message: error.message.slice(0, 300),
      error_name: error.name || 'Error',
      page: window.location.pathname,
    })
    reloadOnceForChunkError(error)
  }, [boundary, error])

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="relative mb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={COW_DUCK_SRC}
          alt="CowDuck looking lost while reading a map"
          width="320"
          height="596"
          decoding="async"
          className="h-auto w-32 sm:w-36"
        />
        <div className="absolute top-2 -right-14 rotate-6 rounded-2xl rounded-bl-sm border-2 border-sky-300 bg-white px-3 py-1 font-display text-lg font-semibold text-slate-900 shadow-lg sm:-right-16 dark:border-sky-400 dark:bg-slate-800 dark:text-white">
          Uh-oh!
        </div>
      </div>

      <h1 className="font-display text-3xl tracking-tight text-slate-900 dark:text-white">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
        CowDuck lost the trail for a moment. Search the docs, go back to the
        documentation home, or try this page again.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href="/search/"
          className="rounded-full bg-sky-300 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-sky-200 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500"
        >
          Search the docs
        </a>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Try again
        </button>
      </div>

      <a
        href="/docs/"
        className="mt-5 text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
      >
        Go to documentation home
      </a>

      {error.digest && (
        <p className="mt-8 text-xs text-slate-400 dark:text-slate-500">
          Error reference: <code>{error.digest}</code>
        </p>
      )}
    </main>
  )
}

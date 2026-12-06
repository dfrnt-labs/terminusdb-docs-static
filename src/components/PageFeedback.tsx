'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

import { NewsletterSignup } from '@/components/NewsletterSignup'

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props: Record<string, string> }) => void
  }
}

function ThumbUpIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
    </svg>
  )
}

function ThumbDownIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
    </svg>
  )
}

export function PageFeedback({ compact = false, showNewsletter = true }: { compact?: boolean; showNewsletter?: boolean }) {
  const pathname = usePathname()
  const [feedback, setFeedback] = useState<'positive' | 'negative' | null>(null)

  const handleFeedback = (type: 'positive' | 'negative') => {
    setFeedback(type)

    if (typeof globalThis !== 'undefined' && globalThis.window?.plausible) {
      globalThis.window.plausible('Page Feedback', {
        props: {
          page: pathname,
          feedback: type,
        },
      })
    }

    if (typeof globalThis !== 'undefined' && globalThis.window) {
      const w = globalThis.window as any
      w.pagesense = w.pagesense || []
      w.pagesense.push(['trackEvent', 'Page Feedback', { page: pathname, feedback: type }])
    }
  }

  const buttonClass = (type: 'positive' | 'negative') => clsx(
    'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-900',
    type === 'positive' && 'hover:text-emerald-600 dark:hover:text-emerald-400',
    type === 'negative' && 'hover:text-amber-600 dark:hover:text-amber-400',
    feedback === type && type === 'positive' && 'text-emerald-600 dark:text-emerald-400',
    feedback === type && type === 'negative' && 'text-amber-600 dark:text-amber-400',
    feedback && feedback !== type && 'opacity-35',
  )

  return (
    <section className={compact ? undefined : 'mt-6'} aria-label="Page feedback">
      <div className={compact ? 'flex items-center gap-1' : 'flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-3'}>
        {!compact && (
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Was this helpful?
          </h2>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleFeedback('positive')}
            className={buttonClass('positive')}
            title="Yes, this page helped"
            aria-label="Yes, this page helped"
            aria-pressed={feedback === 'positive'}
          >
            <ThumbUpIcon className="h-4 w-4" />
          </button><button
            type="button"
            onClick={() => handleFeedback('negative')}
            className={buttonClass('negative')}
            title="No, this page didn't help"
            aria-label="No, this page didn't help"
            aria-pressed={feedback === 'negative'}
          >
            <ThumbDownIcon className="h-4 w-4" />
          </button>
          
        </div>
        {feedback && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thanks for your feedback.
          </p>
        )}
      </div>
      {showNewsletter && <NewsletterSignup />}
    </section>
  )
}

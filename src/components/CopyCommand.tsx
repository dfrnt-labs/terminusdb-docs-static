'use client'

import { useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import { currentAbVariant } from '@/lib/ab'

type CopyCommandProps = {
  command: string
  /** Name of the block on the page, sent with the code_copy event. */
  block: string
  /** A/B test id, so the copy is counted per variant. */
  test?: string
}

/** One-line command with a copy button. Sends the existing code_copy event. */
export function CopyCommand({ command, block, test }: CopyCommandProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    trackEvent('code_copy', {
      language: 'shell',
      heading: `docs-home-${block}`,
      block,
      ...(test ? { ab_variant: currentAbVariant(test) } : {}),
    })
  }

  return (
    <div className="flex items-center gap-2 overflow-hidden rounded-lg bg-slate-900 py-2 pr-2 pl-3 dark:bg-slate-800/80">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-slate-100 sm:text-sm">
        {command}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy command: ${command}`}
        className="flex-none rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

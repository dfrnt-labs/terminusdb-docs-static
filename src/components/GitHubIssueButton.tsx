'use client'

import { Bug } from 'lucide-react'

import { usePathname } from 'next/navigation'

export function GitHubIssueButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const pathname = usePathname()
  
  const getGitHubIssueUrl = () => {
    const baseUrl = 'https://github.com/dfrnt-labs/terminusdb-docs-static/issues/new'
    const title = encodeURIComponent(`Documentation issue: ${pathname}`)
    const locationHref = typeof globalThis !== 'undefined' && globalThis.window ? globalThis.window.location.href : pathname
    const body = encodeURIComponent(
      `## Page URL\n${locationHref}\n\n## Issue Description\n\n<!-- Please describe the issue with this documentation page -->\n\n`
    )
    return `${baseUrl}?title=${title}&body=${body}`
  }

  return (
    <a
      href={getGitHubIssueUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-8 items-center gap-2 rounded-md text-sm ${iconOnly ? 'w-8 justify-center' : 'px-2'} text-slate-600 hover:bg-slate-100 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400 transition-colors focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none`}
      title="Report an issue with this page"
      aria-label={iconOnly ? 'Report an issue with this page' : undefined}
    >
      <Bug className="h-4 w-4" aria-hidden="true" />
      {!iconOnly && <span>Report an issue</span>}
    </a>
  )
}

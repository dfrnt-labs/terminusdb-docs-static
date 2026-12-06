'use client'

import { Github } from 'lucide-react'

import { usePathname } from 'next/navigation'

export function GitHubEditButton() {
  const pathname = usePathname()
  
  // Convert pathname to GitHub file path
  const getGitHubEditUrl = () => {
    const baseUrl = 'https://github.com/dfrnt-labs/terminusdb-docs-static/edit/main/src/app'
    const filePath = `${pathname.replace(/\/$/, '')}/page.md`
    return `${baseUrl}${filePath}`
  }

  return (
    <a
      href={getGitHubEditUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-8 items-center gap-2 rounded-md px-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 focus-visible:outline-none"
      title="Edit this page on GitHub"
    >
      <Github className="h-4 w-4" aria-hidden="true" />
      <span>Edit this page</span>
    </a>
  )
}

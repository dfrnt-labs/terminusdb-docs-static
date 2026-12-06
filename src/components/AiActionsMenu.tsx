'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bot, ChevronDown, ExternalLink, FileText } from 'lucide-react'

function promptUrl(pathname: string, tool: 'chatgpt' | 'claude' | 'mistral') {
  const pageUrl = `https://terminusdb.com${pathname}`
  const prompt = encodeURIComponent(
    `I'm looking at ${pageUrl}.\n\nWould you kindly explain, summarize the concept, and answer any questions I have about it?`,
  )
  if (tool === 'chatgpt') return `https://chatgpt.com/?q=${prompt}`
  if (tool === 'claude') return `https://claude.ai/new?q=${prompt}`
  return `https://chat.mistral.ai/chat?q=${prompt}`
}

export function AiActionsMenu({ hasRawMarkdown = true }: { hasRawMarkdown?: boolean }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const markdownUrl = `https://terminusdb.com${pathname.replace(/\/$/, '')}/page.md`

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const items = [
    ['ChatGPT', promptUrl(pathname, 'chatgpt')],
    ['Claude', promptUrl(pathname, 'claude')],
    ['Mistral', promptUrl(pathname, 'mistral')],
  ] as const

  return (
    <div ref={rootRef} className="relative flex-none">
      <div className="flex h-8 overflow-hidden rounded-md border border-slate-200 bg-white text-sm font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <a
          href={hasRawMarkdown ? markdownUrl : promptUrl(pathname, 'chatgpt')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2.5 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none dark:hover:bg-slate-800 dark:hover:text-white"
          title={hasRawMarkdown ? 'Open the raw Markdown for AI tools' : 'Open this page in ChatGPT'}
        >
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          AI
        </a>
        <button
          type="button"
          aria-label="Choose an AI assistant"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
              requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
            }
          }}
          className="flex cursor-pointer items-center border-l border-slate-200 px-1.5 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div
          role="menu"
          aria-label="AI page actions"
          className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="px-3 pt-2 pb-1 text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Ask about this page
          </p>
          {items.map(([label, href]) => (
            <a
              key={label}
              role="menuitem"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:bg-slate-800"
            >
              {label}
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </a>
          ))}
          {hasRawMarkdown && (
            <>
              <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
              <a
                role="menuitem"
                href={markdownUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:bg-slate-800"
              >
                <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Markdown source
              </a>
            </>
          )}
        </div>
      )}
    </div>
  )
}

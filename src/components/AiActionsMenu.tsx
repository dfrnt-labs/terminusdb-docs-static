'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bot, ChevronDown, ExternalLink, FileText, Sparkles } from 'lucide-react'

function promptUrl(pathname: string, tool: 'chatgpt' | 'claude' | 'gemini' | 'mistral') {
  const pageUrl = `https://terminusdb.com${pathname}`
  const prompt = encodeURIComponent(
    `I'm looking at ${pageUrl}.\n\nWould you kindly explain, summarize the concept, and answer any questions I have about it?`,
  )
  if (tool === 'chatgpt') return `https://chatgpt.com/?q=${prompt}`
  if (tool === 'claude') return `https://claude.ai/new?q=${prompt}`
  if (tool === 'gemini') return `https://gemini.google.com/app?q=${prompt}`
  return `https://chat.mistral.ai/chat?q=${prompt}`
}

export function AiActionsMenu({
  hasRawMarkdown = true,
  align = 'right',
  side = 'bottom',
  variant = 'button',
}: {
  hasRawMarkdown?: boolean
  align?: 'left' | 'right'
  side?: 'top' | 'bottom'
  variant?: 'button' | 'link'
}) {
  const isLink = variant === 'link'
  const menuLabel = (label: string) => (label === 'ChatGPT' ? 'Chat in ChatGPT' : `Ask ${label}`)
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
    ['Gemini', promptUrl(pathname, 'gemini')],
    ['Mistral', promptUrl(pathname, 'mistral')],
  ] as const

  const toggleWithKeyboard = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
    }
  }

  return (
    <div ref={rootRef} className={`relative flex-none ${isLink ? 'flex w-full' : 'inline-flex'}`}>
      {isLink ? (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          onKeyDown={toggleWithKeyboard}
          className={`group flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none ${open ? 'bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'}`}
        >
          <Sparkles className="h-4 w-4 transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400" aria-hidden="true" />
          <span className="flex-1 text-left">Ask AI about this page</span>
          <ChevronDown className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:opacity-100 ${open ? '' : 'rotate-180'}`} aria-hidden="true" />
        </button>
      ) : (
      <div className="flex h-8 overflow-hidden rounded-md border border-slate-200 bg-white text-sm font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <a
          href={promptUrl(pathname, 'chatgpt')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2.5 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none dark:hover:bg-slate-800 dark:hover:text-white"
          title="Chat with this article in ChatGPT"
          aria-label="Chat with this article in ChatGPT"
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
          onKeyDown={toggleWithKeyboard}
          className="flex cursor-pointer items-center border-l border-slate-200 px-1.5 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      )}
      {open && (
        <div
          role="menu"
          aria-label="AI page actions"
          className={`absolute z-50 animate-menu-in overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10 dark:border-slate-700/80 dark:bg-slate-900 dark:shadow-black/40 ${isLink ? 'w-full' : 'w-52'} ${align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'} ${side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2 origin-bottom-left'}`}
        >
          <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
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
              className="group/item flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:bg-slate-800"
            >
              {menuLabel(label)}
              <ExternalLink className="h-3.5 w-3.5 text-slate-400 opacity-0 transition-opacity group-hover/item:opacity-100 group-focus-visible/item:opacity-100" aria-hidden="true" />
            </a>
          ))}
          {hasRawMarkdown && (
            <>
              <div className="-mx-1 my-1 border-t border-slate-200 dark:border-slate-800" />
              <a
                role="menuitem"
                href={markdownUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:bg-slate-800"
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

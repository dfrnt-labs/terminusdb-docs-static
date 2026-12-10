'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { Github } from 'lucide-react'

import { Logo } from '@/components/Logo'
import { ScrollLink } from '@/components/ScrollLink'
import { Search } from '@/components/Search'
import { ThemeSelector } from '@/components/ThemeSelector'
import { TrackedLink } from '@/components/TrackedLink'

const nav = [
  ['Product', '/product/'],
  ['Pricing', '/pricing/'],
  ['Enterprise', '/enterprise/'],
  ['Docs', '/docs/start-here/'],
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const active = (href: string) => {
    const base = href.replace(/\/$/, '')
    return pathname === base || pathname.startsWith(`${base}/`) || (base === '/docs/start-here' && pathname.startsWith('/docs'))
  }
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
        <ScrollLink href="/" aria-label="TerminusDB home"><Logo className="h-8 w-auto" /></ScrollLink>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Commercial site">
          {nav.map(([label, href]) => <ScrollLink key={href} href={href} aria-current={active(href) ? 'page' : undefined} className={clsx('border-b-2 py-1 text-sm font-medium transition', active(href) ? 'border-sky-500 text-slate-950 dark:text-white' : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white')}>{label}</ScrollLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Search />
          <ThemeSelector className="relative z-10 hidden sm:block" />
          <TrackedLink id="btn-sitewide-header-github" href="https://github.com/terminusdb/terminusdb" aria-label="TerminusDB on GitHub" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300">
            <Github aria-hidden="true" className="h-5 w-5" />
          </TrackedLink>
          <TrackedLink href="/contact/?intent=enterprise&from=site-header" event="contact_cta" eventProps={{ placement: 'site-header', intent: 'enterprise' }} className="hidden h-10 items-center whitespace-nowrap rounded-lg bg-sky-300 px-4 text-sm font-semibold text-slate-900 transition hover:bg-sky-200 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500 sm:inline-flex">Talk to us</TrackedLink>
          <button type="button" aria-expanded={open} aria-controls="site-mobile-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 md:hidden dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" className="h-5 w-5 stroke-current">
              {open ? <path d="M5 5l14 14M19 5l-14 14" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      <nav id="site-mobile-nav" className={clsx('border-t border-slate-200 bg-white px-4 py-2 md:hidden dark:border-slate-800 dark:bg-slate-950', !open && 'hidden')}>
        {nav.map(([label, href]) => <ScrollLink key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? 'page' : undefined} className={clsx('flex h-11 items-center border-l-2 pl-3 text-sm font-medium', active(href) ? 'border-sky-500 text-sky-700 dark:text-sky-300' : 'border-transparent text-slate-700 dark:text-slate-200')}>{label}</ScrollLink>)}
        <TrackedLink href="/contact/?intent=enterprise&from=mobile-menu" event="contact_cta" eventProps={{ placement: 'mobile-menu', intent: 'enterprise' }} onClick={() => setOpen(false)} className="mt-2 flex h-11 items-center justify-center rounded-lg bg-sky-300 text-sm font-semibold text-slate-950">Talk to us</TrackedLink>
      </nav>
    </header>
  )
}

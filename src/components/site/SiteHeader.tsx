'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

import { buttonClass } from '@/components/Button'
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
          <TrackedLink href="/contact/?intent=enterprise&from=site-header" event="contact_cta" eventProps={{ placement: 'site-header', intent: 'enterprise' }} className={buttonClass('primary','sm','hidden sm:inline-flex')}>Talk to us</TrackedLink>
          <button type="button" aria-expanded={open} aria-controls="site-mobile-nav" onClick={() => setOpen(!open)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold md:hidden dark:border-slate-700">Menu</button>
        </div>
      </div>
      <nav id="site-mobile-nav" className={clsx('border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-800', !open && 'hidden')}>
        {nav.map(([label, href]) => <ScrollLink key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? 'page' : undefined} className={clsx('block border-l-2 py-2 pl-3 text-sm font-medium', active(href) ? 'border-sky-500 text-sky-700 dark:text-sky-300' : 'border-transparent text-slate-700 dark:text-slate-200')}>{label}</ScrollLink>)}
        <TrackedLink href="/contact/?intent=enterprise&from=site-header" className="block py-2 text-sm font-semibold text-sky-600 dark:text-sky-300">Talk to us</TrackedLink>
      </nav>
    </header>
  )
}

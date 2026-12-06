'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Logo } from '@/components/Logo'
import { MobileNavigation } from '@/components/MobileNavigation'
import { Navigation } from '@/components/Navigation'
import { Search } from '@/components/Search'
import { ThemeSelector } from '@/components/ThemeSelector'
import { TrackedLink } from '@/components/TrackedLink'
import { ScrollLink } from './ScrollLink'
import { Footer } from '@/components/Footer'
import { AnnouncementBar } from '@/components/site/AnnouncementBar'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { isDocsZonePath } from '@/lib/site-zone'
import { navigation } from '@/lib/navigation'
import { SlotProvider } from '@/components/RunnableFence/SlotContext'

function GitHubIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z" />
    </svg>
  )
}

export function Header() {
  const pathname = usePathname()
  const hideContactCta = /^\/contact(?:\/thanks)?\/?$/.test(pathname)
  const [scrolled, setScrolled] = useState(false)
  const [headingTitle, setHeadingTitle] = useState<string>()
  const navigationTitle = navigation
    .flatMap((section) => section.links)
    .find((link) => link.href === pathname)?.title
  const pageTitle = navigationTitle ?? headingTitle

  useEffect(() => {
    setHeadingTitle(undefined)
    const frame = requestAnimationFrame(() => {
      setHeadingTitle(document.querySelector('main h1')?.textContent ?? undefined)
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 160)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="grid h-16 grid-cols-[2.5rem_1fr_auto] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:flex lg:px-8">
        <div className="lg:hidden">
          <MobileNavigation />
        </div>
        <div className="relative flex h-10 min-w-0 shrink-0 flex-col items-center justify-self-center lg:justify-self-start">
          <div className={`flex flex-col items-center transition-opacity duration-200 ${scrolled && pageTitle ? 'opacity-0 lg:opacity-100' : 'opacity-100'}`}>
            <ScrollLink href="/" aria-label="Home page">
              <Logo className="h-8 w-auto" />
            </ScrollLink>
            <ScrollLink
              href="/docs/start-here/"
              aria-current="page"
              className="-mt-1.5 self-end text-[8px] font-semibold uppercase leading-none tracking-[0.24em] text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300"
            >
              Documentation
            </ScrollLink>
          </div>
          {pageTitle && (
            <div className={`absolute inset-x-0 top-1/2 flex min-w-0 -translate-y-1/2 justify-center transition-opacity duration-200 lg:hidden ${scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <span className="max-w-full truncate text-sm font-semibold text-slate-900 dark:text-white">{pageTitle}</span>
            </div>
          )}
        </div>
        <nav className="ml-4 hidden items-center gap-5 lg:flex" aria-label="Documentation sections">
          {[
            ['Start here', '/docs/start-here/'],
            ['Topics', '/docs/topics/'],
            ["What's new", '/docs/whats-new/'],
          ].map(([label, href]) => {
            const isActive = pathname.startsWith(href.replace(/\/$/, ''))
            return (
              <ScrollLink
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={isActive
                  ? 'whitespace-nowrap border-b-2 border-sky-500 py-1 text-sm font-medium text-slate-950 dark:text-white'
                  : 'whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'}
              >
                {label}
              </ScrollLink>
            )
          })}
        </nav>
        {pageTitle && (
          <span className={`hidden max-w-64 truncate border-l border-slate-200 pl-5 text-sm font-medium text-slate-500 transition-opacity duration-200 xl:block dark:border-slate-700 dark:text-slate-400 ${scrolled ? 'opacity-100' : 'opacity-0'}`}>
            {pageTitle}
          </span>
        )}
        <div className="flex items-center justify-self-end gap-2 sm:gap-3 lg:ml-auto">
          {!hideContactCta && (
            <TrackedLink
              href="/contact/?from=header"
              event="contact_cta"
              eventProps={{ placement: 'header', intent: 'enterprise' }}
              aria-label="Talk to us"
              className="hidden h-10 items-center whitespace-nowrap rounded-lg bg-sky-300 px-4 text-sm font-semibold text-slate-900 transition hover:bg-sky-200 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500 sm:inline-flex"
            >
              Talk to us
            </TrackedLink>
          )}
          <Search />
          <ThemeSelector className="relative z-10 hidden sm:block" />
          <ScrollLink
            href="https://github.com/terminusdb/terminusdb"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 md:flex dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            aria-label="GitHub"
          >
            <GitHubIcon className="h-5 w-5 fill-current" />
          </ScrollLink>
        </div>
      </div>
    </header>
  )
}

export function Layout({ children }: { children: React.ReactNode }) {
  let pathname = usePathname()
  const docsZone = isDocsZonePath(pathname)

  if (!docsZone) {
    return (
      <SlotProvider>
        <div className="flex min-h-screen w-full flex-col bg-white dark:bg-slate-950">
          <AnnouncementBar />
          <SiteHeader />
          <div className="flex flex-auto flex-col">{children}</div>
          <SiteFooter />
        </div>
      </SlotProvider>
    )
  }

  return (
    <SlotProvider>
      <div className="flex w-full flex-col">
        <AnnouncementBar />
        <Header />

        <div className="relative mx-auto flex w-full max-w-8xl flex-auto justify-center sm:px-2 lg:px-8 xl:px-12">
          <div className="hidden lg:relative lg:block lg:flex-none lg:min-h-[calc(100vh-4rem)]">
            <div className="absolute inset-y-0 right-0 w-[50vw] bg-slate-50 dark:hidden" />
            <div className="absolute top-16 right-0 bottom-0 hidden h-12 w-px bg-linear-to-t from-slate-800 dark:block" />
            <div className="absolute top-28 right-0 bottom-0 hidden w-px bg-slate-800 dark:block" />
            <div className="sticky top-[4rem] -ml-0.5 h-[calc(100vh-4rem)] w-64 overflow-x-hidden overflow-y-auto py-16 pr-8 pl-0.5 xl:w-72 xl:pr-16">
              <Navigation />
            </div>
          </div>
          {children}
        </div>
        <Footer />
      </div>
    </SlotProvider>
  )
}

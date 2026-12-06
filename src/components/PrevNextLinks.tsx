'use client'

import { usePathname } from 'next/navigation'
import clsx from 'clsx'

import { flattenNavigationLinks, navigation } from '@/lib/navigation'
import { ScrollLink } from './ScrollLink'

function ArrowIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...props}>
      <path d="m9.182 13.423-1.17-1.16 3.505-3.505H3V7.065h8.517l-3.506-3.5L9.181 2.4l5.512 5.511-5.511 5.512Z" />
    </svg>
  )
}

function normalizePath(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

function PageLink({
  title,
  href,
  dir,
}: {
  title: string
  href: string
  dir: 'previous' | 'next'
}) {
  return (
    <ScrollLink
      href={href}
      className={clsx(
        'group flex min-h-20 flex-col justify-center rounded-xl border border-slate-200 p-4 transition hover:border-sky-300 hover:bg-sky-50/60 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-slate-800 dark:hover:border-sky-800 dark:hover:bg-sky-950/20 dark:focus-visible:ring-offset-slate-900',
        dir === 'next' && 'sm:items-end sm:text-right',
      )}
    >
      <span className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {dir === 'previous' && <ArrowIcon className="h-3.5 w-3.5 -scale-x-100 fill-current" />}
        {dir === 'previous' ? 'Previous' : 'Next'}
        {dir === 'next' && <ArrowIcon className="h-3.5 w-3.5 fill-current" />}
      </span>
      <span className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-300">
        {title}
      </span>
    </ScrollLink>
  )
}

export function PrevNextLinks() {
  let pathname = usePathname()
  let currentPath = normalizePath(pathname ?? '')
  let allLinks = navigation.flatMap((section) => flattenNavigationLinks(section.links))
  let linkIndex = allLinks.findIndex((link) => normalizePath(link.href) === currentPath)
  let previousPage = linkIndex > -1 ? allLinks[linkIndex - 1] : null
  let nextPage = linkIndex > -1 ? allLinks[linkIndex + 1] : null

  if (!nextPage && !previousPage) return null

  return (
    <nav aria-label="Pagination" className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-800">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>{previousPage && <PageLink dir="previous" {...previousPage} />}</div>
        <div>{nextPage && <PageLink dir="next" {...nextPage} />}</div>
      </div>
    </nav>
  )
}

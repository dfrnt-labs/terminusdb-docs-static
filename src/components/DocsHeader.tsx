'use client'

import { usePathname } from 'next/navigation'

import { navigation } from '@/lib/navigation'
import { AiActionsMenu } from '@/components/AiActionsMenu'
import { BookmarkButton } from '@/components/BookmarkButton'
import { ConnectionIndicator } from '@/components/ConnectionSettings/ConnectionIndicator'

function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function DocsHeader({
  title,
  hasRawMarkdown = true,
  updatedDate,
}: {
  title?: string
  hasRawMarkdown?: boolean
  updatedDate?: string | null
}) {
  let pathname = usePathname()
  let section = navigation.find((section) =>
    section.links.find((link) => link.href === pathname),
  )

  if (!title && !section) {
    return null
  }

  return (
    <header className="mb-9 space-y-1">
      <div className="flex items-end justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          {section && (
            <p className="font-display text-sm font-medium text-sky-500">
              {section.title}
            </p>
          )}
          {title && (
            <h1 className="font-display text-3xl tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
          )}
          {updatedDate && (
            <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
              Updated <time dateTime={updatedDate.slice(0, 10)}>{formatDate(updatedDate)}</time>
            </p>
          )}
        </div>
        <div className="flex flex-none items-center gap-1.5 pb-0.5">
          <BookmarkButton />
          <ConnectionIndicator />
          <AiActionsMenu hasRawMarkdown={hasRawMarkdown} />
        </div>
      </div>
    </header>
  )
}

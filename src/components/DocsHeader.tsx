'use client'

import { usePathname } from 'next/navigation'

import { navigation } from '@/lib/navigation'
import { OpenInAI } from '@/components/OpenInAI'
import { BookmarkButton } from '@/components/BookmarkButton'
import { ConnectionIndicator } from '@/components/ConnectionSettings/ConnectionIndicator'

export function DocsHeader({
  title,
  hasRawMarkdown = true,
}: {
  title?: string
  hasRawMarkdown?: boolean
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex-1 space-y-1">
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
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 pt-1">
          <BookmarkButton />
          <ConnectionIndicator />
          <div className="xl:hidden"><OpenInAI hasRawMarkdown={hasRawMarkdown} /></div>
        </div>
      </div>
    </header>
  )
}

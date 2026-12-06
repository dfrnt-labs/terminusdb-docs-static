'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import clsx from 'clsx'

import { hasAnalyticsConsent } from '@/lib/consent'

export const announcement = {
  enabled: true,
  topic: '12.1 RC',
  cookieName: 'tdb_topic_12_1_rc',
  message: 'TerminusDB 12.1 is in release candidate',
  cta: 'Follow the release',
  href: '/releases/12-1/',
}

export function AnnouncementBar() {
  const pathname = usePathname()
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)

  const visible = pathname === '/'

  useEffect(() => {
    document.documentElement.dataset.announcement = visible ? 'show' : 'hide'
  }, [visible])

  if (!announcement.enabled) return null

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    if (hasAnalyticsConsent()) {
      document.cookie = `${announcement.cookieName}=clicked; path=/; max-age=31536000; samesite=lax`
    }
    setLeaving(true)
    window.setTimeout(() => router.push(announcement.href), 180)
  }

  return (
    <div data-announcement-bar className={clsx('overflow-hidden bg-sky-100 text-sky-950 transition-all duration-200 ease-out dark:bg-sky-950 dark:text-sky-100', leaving || !visible ? 'max-h-0 -translate-y-full opacity-0' : 'max-h-12 translate-y-0 opacity-100')}>
      <a href={announcement.href} onClick={handleClick} className="flex h-10 items-center justify-center gap-2 px-3 text-center text-xs font-medium whitespace-nowrap hover:underline sm:gap-2.5 sm:text-sm">
        <span className="rounded-full bg-sky-200 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-sky-900 dark:bg-sky-900 dark:text-sky-100">{announcement.topic}</span>
        <span className="hidden sm:inline">{announcement.message}</span>
        <span className="sm:hidden">Release candidate</span>
        <span aria-hidden="true" className="hidden text-sky-500 sm:inline">•</span>
        <span className="shrink-0 font-semibold">{announcement.cta} →</span>
      </a>
    </div>
  )
}

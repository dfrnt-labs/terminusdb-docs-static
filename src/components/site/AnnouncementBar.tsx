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
      <a href={announcement.href} onClick={handleClick} className="flex min-h-10 flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-1.5 text-center text-sm font-medium hover:underline">
        <span className="rounded-full bg-sky-200 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-sky-900 dark:bg-sky-900 dark:text-sky-100">{announcement.topic}</span>
        <span>{announcement.message}</span>
        <span aria-hidden="true" className="text-sky-500">•</span>
        <span className="font-semibold">{announcement.cta} →</span>
      </a>
    </div>
  )
}

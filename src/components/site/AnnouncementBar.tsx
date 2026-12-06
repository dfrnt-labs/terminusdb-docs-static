import { ScrollLink } from '@/components/ScrollLink'

export const announcement = {
  enabled: true,
  message: 'TerminusDB 12.1 is in release candidate',
  cta: 'Follow the release',
  href: '/releases/12.1/',
}

export function AnnouncementBar() {
  if (!announcement.enabled) return null
  return (
    <div className="bg-sky-100 px-4 py-2 text-center text-sm text-sky-950 dark:bg-sky-950 dark:text-sky-100">
      <ScrollLink href={announcement.href} className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-medium hover:underline">
        <span>{announcement.message}</span>
        <span aria-hidden="true" className="text-sky-500">•</span>
        <span className="font-semibold">{announcement.cta} →</span>
      </ScrollLink>
    </div>
  )
}

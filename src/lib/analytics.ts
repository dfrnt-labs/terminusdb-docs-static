/**
 * One place to send analytics events.
 * Goes to Plausible, to PageSense (activity + goal event), and to PostHog
 * when a PostHog client is on the page.
 */
export type EventProps = Record<string, string | number | boolean>

type Plausible = ((...args: unknown[]) => void) & { q?: unknown[][] }

function ensurePlausible(w: Record<string, unknown>): Plausible {
  const existing = w.plausible as Plausible | undefined
  if (typeof existing === 'function') return existing

  const queue: Plausible = (...args: unknown[]) => {
    queue.q = queue.q || []
    queue.q.push(args)
  }
  w.plausible = queue
  return queue
}

export function trackEvent(name: string, props: EventProps = {}) {
  if (typeof window === 'undefined') return
  const w = window as unknown as Record<string, unknown>

  ensurePlausible(w)(name, { props })

  const pagesense = w.pagesense as unknown[] | undefined
  if (Array.isArray(pagesense)) {
    pagesense.push(['trackActivity', name, props])
    pagesense.push(['trackEvent', name])
  }

  const posthog = w.posthog as
    | { capture?: (event: string, properties?: EventProps) => void }
    | undefined
  posthog?.capture?.(name, props)
}

/**
 * Links that should send an event when clicked.
 * Add a line here to track a new kind of link.
 */
const linkEvents: { match: RegExp; event: string }[] = [
  { match: /^https?:\/\/(www\.)?(discord\.gg\/|discord\.com\/invite\/)/i, event: 'discord_join' },
  { match: /^https?:\/\/(www\.)?github\.com\/terminusdb\//i, event: 'github_click' },
  { match: /^https:\/\/bookings\.gettier\.ai\//i, event: 'contact_cta' },
]

export function eventForHref(href: string | undefined): string | undefined {
  if (!href) return undefined
  return linkEvents.find((rule) => rule.match.test(href))?.event
}

/** Name-only PageSense event, for outcomes Plausible gets as props instead. */
export function trackPageSenseEvent(name: string) {
  if (typeof window === 'undefined') return
  const pagesense = (window as unknown as Record<string, unknown>).pagesense
  if (Array.isArray(pagesense)) pagesense.push(['trackEvent', name])
}

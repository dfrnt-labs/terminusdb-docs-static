/**
 * Visitor consent for analytics that set cookies (PageSense).
 * Plausible is cookieless and runs for everyone, so it is not gated here.
 * The choice lives in localStorage, never in a cookie.
 */
export const CONSENT_KEY = 'tdb-consent'
export const CONSENT_VERSION = 1
export const CONSENT_OPEN_EVENT = 'tdb-consent:open'
export const CONSENT_CHANGE_EVENT = 'tdb-consent:change'
export const PAGESENSE_SRC =
  'https://cdn-eu.pagesense.io/js/dfrntportal/f8362a538f154a008185ef60836499f5.js'
/** Second PageSense project. Both run side by side for a while; the old one is removed in Feb 2027. */
export const PAGESENSE_SRC_NEW =
  'https://cdn-eu.pagesense.io/js/dfrntportal/cdd3332c50bb410281516caefcb8a2d7.js'
const PAGESENSE_SCRIPTS = [
  { id: 'pagesense-script', src: PAGESENSE_SRC },
  { id: 'pagesense-script-new', src: PAGESENSE_SRC_NEW },
]

export type Consent = { analytics: boolean; v: number; at: string }

/** Parses a stored value. Unknown shapes or versions count as "no choice yet". */
export function parseConsent(raw: string | null): Consent | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof (value as Consent).analytics === 'boolean' &&
      (value as Consent).v === CONSENT_VERSION &&
      typeof (value as Consent).at === 'string'
    ) {
      return value as Consent
    }
  } catch {
    // Corrupt value: ask again.
  }
  return null
}

export function getConsent(): Consent | null {
  if (typeof window === 'undefined') return null
  try {
    return parseConsent(window.localStorage.getItem(CONSENT_KEY))
  } catch {
    return null // Storage blocked: treat as no consent.
  }
}

export function hasAnalyticsConsent(): boolean {
  return getConsent()?.analytics === true
}

export function setConsent(analytics: boolean): Consent {
  const consent: Consent = {
    analytics,
    v: CONSENT_VERSION,
    at: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
  } catch {
    // Storage blocked: the choice still applies to this page view.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CONSENT_CHANGE_EVENT, { detail: consent }),
    )
  }
  return consent
}

/** Accepts analytics consent and starts the consent-gated analytics. */
export function acceptAnalyticsConsent(): Consent {
  const consent = setConsent(true)
  const plausible = (window as unknown as Record<string, unknown>).plausible
  if (typeof plausible === 'function') plausible('consent_given')
  loadPageSense()
  return consent
}

/** Injects each PageSense script once. Call only after consent. */
export function loadPageSense() {
  for (const { id, src } of PAGESENSE_SCRIPTS) {
    if (document.getElementById(id)) continue
    const script = document.createElement('script')
    script.id = id
    script.async = true
    script.src = src
    document.head.appendChild(script)
  }
}

/** Reopens the consent banner (footer "Cookie settings"). */
export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

/**
 * Visitor consent for scripts that set cookies (PageSense, SalesIQ).
 * Plausible is cookieless and runs for everyone, so it is not gated here.
 * The choice lives in localStorage, never in a cookie.
 */
export const CONSENT_KEY = 'tdb-consent'
export const CONSENT_VERSION = 1
export const CONSENT_OPEN_EVENT = 'tdb-consent:open'
export const CONSENT_CHANGE_EVENT = 'tdb-consent:change'
export const PAGESENSE_SRC =
  'https://cdn-eu.pagesense.io/js/dfrntportal/cdd3332c50bb410281516caefcb8a2d7.js'

/** Zoho SalesIQ widget, EU data centre. The widget code is in the URL. */
export const SALESIQ_SRC =
  'https://salesiq.zohopublic.eu/widget?wc=siq7ba25c5237edde213903a8c71448d2e489c6fe6c7ef8b70492bb94f262d3f531'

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

/** Sends a consent decision without counting it as engagement in Plausible. */
export function trackConsentEvent(name: 'consent_given' | 'consent_declined') {
  if (typeof window === 'undefined') return
  const plausible = (window as unknown as Record<string, unknown>).plausible
  if (typeof plausible === 'function') plausible(name, { interactive: false })
}

/** Accepts analytics consent and starts the consent-gated analytics. */
export function acceptAnalyticsConsent(): Consent {
  const consent = setConsent(true)
  trackConsentEvent('consent_given')
  loadConsentScripts()
  return consent
}

/** Starts every consent-gated script. Call only after consent. Safe to repeat. */
export function loadConsentScripts() {
  loadPageSense()
  loadSalesIq()
}

/** Injects the PageSense script once. Call only after consent. */
export function loadPageSense() {
  if (document.getElementById('pagesense-script')) return
  const script = document.createElement('script')
  script.id = 'pagesense-script'
  script.async = true
  script.src = PAGESENSE_SRC
  document.head.appendChild(script)
}

/**
 * Injects the Zoho SalesIQ widget once (Zoho's own snippet). Call only after
 * consent. The chat bubble shows only when an operator is online.
 */
export function loadSalesIq() {
  const w = window as unknown as { $zoho?: { salesiq?: unknown } }
  w.$zoho = w.$zoho || {}
  w.$zoho.salesiq = w.$zoho.salesiq || { ready() {} }
  if (document.getElementById('zsiqscript')) return
  const script = document.createElement('script')
  script.id = 'zsiqscript'
  script.defer = true
  script.src = SALESIQ_SRC
  document.body.appendChild(script)
}

/** Reopens the consent banner (footer "Cookie settings"). */
export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

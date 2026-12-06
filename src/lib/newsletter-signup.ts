export const NEWSLETTER_KEY = 'tdb-newsletter'
export const NEWSLETTER_SUBSCRIBED = 'subscribed'

/** Zoho and GA both treat utm_medium=email as newsletter traffic. */
export function cameFromNewsletter(search: string): boolean {
  for (const [key, value] of new URLSearchParams(search)) {
    if (key.toLowerCase() === 'utm_medium' && value.toLowerCase() === 'email') {
      return true
    }
  }
  return false
}

export function shouldShowNewsletterSignup(
  storedValue: string | null,
  search: string,
): boolean {
  return storedValue !== NEWSLETTER_SUBSCRIBED && !cameFromNewsletter(search)
}

export const DEFAULT_CONTACT_INTENT = 'terminusdb-contact-us-form'

export const CONTACT_SOURCES = [
  'header',
  'hero',
  'cloud-top',
  'cloud-inline',
  'cloud-bottom',
  'easter-egg',
  'site-header',
  'home-hero',
  'home-usecase-dpp',
  'home-closing',
  'product-bottom',
  'pricing-bottom',
  'enterprise-bottom',
  'vector-search-bottom',
  'release-12-1',
] as const

export type ContactSource = (typeof CONTACT_SOURCES)[number]

export function normalizeContactSource(
  value: string | null | undefined,
): ContactSource | undefined {
  return CONTACT_SOURCES.find((source) => source === value)
}

export function contactIntentForSource(
  source: ContactSource | undefined,
  baseIntent = DEFAULT_CONTACT_INTENT,
): string {
  const intent = source ? `${baseIntent}:${source}` : baseIntent
  return intent.slice(0, 255)
}

export const CONTACT_INTENTS = [
  'enterprise',
  'pricing',
  'product',
  'vector_search',
  'release_12_1',
  'azure_waitlist',
  'cloud_early_access',
] as const

export type ContactIntent = (typeof CONTACT_INTENTS)[number]

export function normalizeContactIntent(
  value: string | null | undefined,
): ContactIntent | undefined {
  return CONTACT_INTENTS.find((intent) => intent === value)
}

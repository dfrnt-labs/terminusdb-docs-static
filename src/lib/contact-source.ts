export const DEFAULT_CONTACT_INTENT = 'terminusdb-contact-us-form'

export const CONTACT_SOURCES = [
  'header',
  'hero',
  'cloud-top',
  'cloud-inline',
  'cloud-bottom',
  'easter-egg',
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

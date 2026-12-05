import type { LeadMagnetCategory } from './contact-form-config'

export const LEAD_PENDING_KEY = 'tdb_lead_pending'

export type LeadPending = {
  intent: string
  category: LeadMagnetCategory
  from?: string
  ts: number
}

type PendingStorage = Pick<Storage, 'getItem' | 'removeItem'>

export function parseLeadPending(raw: string | null): LeadPending | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const pending = value as Partial<LeadPending>
    if (
      typeof pending.intent !== 'string' ||
      pending.intent.length === 0 ||
      pending.intent.length > 255 ||
      typeof pending.category !== 'string' ||
      pending.category.length === 0 ||
      typeof pending.ts !== 'number' ||
      !Number.isFinite(pending.ts) ||
      (pending.from !== undefined && typeof pending.from !== 'string')
    ) {
      return null
    }
    return {
      intent: pending.intent,
      category: pending.category as LeadMagnetCategory,
      ...(pending.from ? { from: pending.from } : {}),
      ts: pending.ts,
    }
  } catch {
    return null
  }
}

/** Reads and always removes the pending marker, so a reload cannot count twice. */
export function consumeLeadPending(storage: PendingStorage): LeadPending | null {
  let raw: string | null
  try {
    raw = storage.getItem(LEAD_PENDING_KEY)
  } catch {
    return null
  }
  if (raw === null) return null
  try {
    storage.removeItem(LEAD_PENDING_KEY)
  } catch {
    // Storage blocked: there is nothing useful we can remove.
  }
  return parseLeadPending(raw)
}

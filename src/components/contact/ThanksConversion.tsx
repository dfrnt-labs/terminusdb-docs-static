'use client'

import { useEffect } from 'react'

import { trackEvent, trackPageSenseEvent } from '@/lib/analytics'
import { consumeLeadPending } from '@/lib/lead-pending'

export function ThanksConversion() {
  useEffect(() => {
    const pending = consumeLeadPending(window.sessionStorage)
    if (!pending) return
    trackEvent('contact_submit', {
      intent: pending.intent,
      category: pending.category,
      ...(pending.from ? { from: pending.from } : {}),
    })
    trackPageSenseEvent('lead_submit')
  }, [])

  return null
}

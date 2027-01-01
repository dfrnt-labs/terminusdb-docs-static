'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { AB_ASSIGN_GLOBAL } from '@/lib/ab'

/**
 * Runs A/B assignment again after a client-side navigation. The inline script
 * in layout.tsx only runs on a full page load. Plausible's pageview props also
 * call it; this covers visits where Plausible does not load. Assignment is
 * idempotent, so a second call does nothing.
 */
export function AbRouteSync() {
  const pathname = usePathname()
  useEffect(() => {
    const assign = (window as unknown as Record<string, unknown>)[AB_ASSIGN_GLOBAL]
    if (typeof assign === 'function') assign()
  }, [pathname])
  return null
}

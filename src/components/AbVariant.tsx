'use client'

import { type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'

import { trackEvent } from '@/lib/analytics'

type AbVariantProps = HTMLAttributes<HTMLDivElement> & {
  /** Test id from src/config/ab-tests.json, e.g. "datalog-next-step". */
  test: string
  /** Variant id for this block, e.g. "B". */
  variant: string
  children: ReactNode
}

/**
 * One A/B variant block. The inline head script hides the variants the visitor
 * was not assigned via the data-ab-test / data-ab-variant attributes; links
 * clicked inside the block are reported as ab_cta_click with ab_variant and
 * target props.
 */
export function AbVariant({ test, variant, children, onClick, onAuxClick, ...rest }: AbVariantProps) {
  const abVariant = `${test}:${variant}`

  const send = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target
    const anchor = target instanceof Element ? target.closest('a[href]') : null
    if (!anchor) return
    // A section can name itself with data-block; the name is sent as the block prop.
    const block = anchor.closest('[data-block]')?.getAttribute('data-block')
    trackEvent('ab_cta_click', {
      ab_variant: abVariant,
      target: anchor.getAttribute('href') ?? '',
      ...(block ? { block } : {}),
    })
  }

  return (
    <div
      data-ab-test={test}
      data-ab-variant={variant}
      onClick={(e) => {
        send(e)
        onClick?.(e)
      }}
      onAuxClick={(e) => {
        if (e.button === 1) send(e)
        onAuxClick?.(e)
      }}
      {...rest}
    >
      {children}
    </div>
  )
}

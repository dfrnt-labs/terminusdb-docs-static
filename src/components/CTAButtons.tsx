'use client'

import { Button, buttonClass, type ButtonSize } from './Button'
import { CtaLink } from './CtaLink'

interface CTAButtonsProps {
  primaryText?: string
  primaryHref?: string
  primaryEvent?: string
  primaryPlacement?: string
  primaryIntent?: string
  secondaryText?: string
  secondaryHref?: string
  size?: ButtonSize
}

export function CTAButtons({
  primaryText = "Try TerminusDB Cloud",
  primaryHref = "/docs/cloud",
  primaryEvent,
  primaryPlacement,
  primaryIntent,
  secondaryText = "Run Docker Locally",
  secondaryHref = "/docs/install-terminusdb-as-a-docker-container",
  size = 'lg',
}: CTAButtonsProps) {
  return (
    <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
      {/* Primary CTA - Inverted, high contrast, prominent. Internal cloud page
          first, so the click can carry a tracking reference onward. */}
      <CtaLink
        href={primaryHref}
        event={primaryEvent}
        placement={primaryPlacement}
        intent={primaryIntent}
        className={buttonClass('primary-inverted', size, 'inline-flex w-full items-center justify-center gap-2 sm:w-auto')}
      >
        {primaryText}
        <svg 
          className="h-5 w-5" 
          fill="none" 
          viewBox="0 0 24 24" 
          strokeWidth={2.5} 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" 
          />
        </svg>
      </CtaLink>

      {/* Secondary CTA - Border variant, subtle */}
      {secondaryText && secondaryHref && (
        <Button
          href={secondaryHref}
          variant="secondary-outline"
          size={size}
          className="inline-flex w-full items-center justify-center gap-2 sm:w-auto"
        >
          {secondaryText}
        </Button>
      )}
    </div>
  )
}

'use client'

import { isValidElement, type AnchorHTMLAttributes, type MouseEvent } from 'react'

import { ExternalLink } from 'lucide-react'

import { eventForHref, trackEvent, type EventProps } from '@/lib/analytics'

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  /** Event to send on click. If not set, it is looked up from the href. */
  event?: string
  eventProps?: EventProps
}

/**
 * A normal <a>, plus an analytics event on left or middle click.
 * Links with no matching event render as a plain <a>.
 */
export function TrackedLink({
  href,
  event,
  eventProps,
  onClick,
  onAuxClick,
  children,
  ...rest
}: TrackedLinkProps) {
  const name = event ?? eventForHref(href)
  const external = /^https?:\/\//.test(href) && !href.startsWith('https://terminusdb.com')
  const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  const iconOnly = isValidElement(children)
  const content = <>
    {children}
    {external && !iconOnly && (
      <>
        <ExternalLink aria-hidden="true" className="ml-0.5 inline h-[0.8em] w-[0.8em] align-[-0.05em] opacity-70" />
        <span className="sr-only"> (opens in a new tab)</span>
      </>
    )}
  </>

  if (!name) {
    return <a href={href} onClick={onClick} onAuxClick={onAuxClick} {...externalProps} {...rest}>{content}</a>
  }

  const send = () =>
    trackEvent(name, { page: window.location.pathname, link: href, ...eventProps })

  return (
    <a
      href={href}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        send()
        onClick?.(e)
      }}
      onAuxClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.button === 1) send()
        onAuxClick?.(e)
      }}
      {...externalProps}
      {...rest}
    >
      {content}
    </a>
  )
}

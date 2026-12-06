import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import clsx from 'clsx'

import { ScrollLink } from '@/components/ScrollLink'
import { navigation, SubNavigation } from '@/lib/navigation'

// Define indicator style types
type IndicatorStyle = 'plusMinus' | 'chevron' | 'border'

export function Navigation({
  className,
  onLinkClick,
}: Readonly<{
  className?: string
  onLinkClick?: React.MouseEventHandler<HTMLAnchorElement>
}>) {
  // Indicator style for nested sections
  const indicatorStyle: IndicatorStyle = 'plusMinus'
  let pathname = usePathname()

  // State for which main sections are open
  const [openMainSections, setOpenMainSections] = useState<Record<string, boolean>>({})

  // Helper to check if any link in a section is active
  const isSectionActive = (section: typeof navigation[0]): boolean => {
    if (!pathname) return false
    
    const checkLinks = (links: SubNavigation[]): boolean => {
      return links.some((link) => {
        if (link.href) {
          if (pathname === link.href || pathname === link.href + '/' || pathname.startsWith(link.href + '/')) {
            return true
          }
        }
        if (link.links) {
          return checkLinks(link.links)
        }
        return false
      })
    }
    
    return checkLinks(section.links)
  }

  // Initialize open sections based on active page
  // isSectionActive depends only on pathname (already in deps)
  useEffect(() => {
    const initialOpenState: Record<string, boolean> = {}
    navigation.forEach((section) => {
      initialOpenState[section.title] = isSectionActive(section)
    })
    setOpenMainSections(initialOpenState)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Toggle main section - close others when opening one
  const toggleMainSection = (sectionTitle: string) => {
    setOpenMainSections((prev) => {
      const newState: Record<string, boolean> = {}
      // Close all sections
      Object.keys(prev).forEach((key) => {
        newState[key] = false
      })
      // Toggle the clicked section
      newState[sectionTitle] = !prev[sectionTitle]
      return newState
    })
  }

  return (
    <nav className={clsx('text-sm', className)}>
      <ul role="list" className="space-y-4">
        {navigation.map((section) => {
          const isOpen = openMainSections[section.title] ?? false
          const isActive = isSectionActive(section)
          
          return (
            <li key={section.title}>
              <h2>
                <button
                  type="button"
                  className={clsx(
                    "flex h-10 w-full cursor-pointer items-center justify-between rounded-lg px-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 focus-visible:outline-none",
                    isActive
                      ? "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-900/20"
                      : "text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  )}
                  aria-expanded={isOpen}
                  onClick={() => toggleMainSection(section.title)}
                >
                  <span>{section.title}</span>
                  <svg aria-hidden="true" viewBox="0 0 16 16" className={isOpen ? 'h-4 w-4 rotate-180 text-slate-400 transition-transform' : 'h-4 w-4 text-slate-400 transition-transform'}><path fill="currentColor" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" /></svg>
                </button>
              </h2>
              {isOpen && (
                <SubNavigationMap
                  links={section.links}
                  onLinkClick={onLinkClick}
                  indicatorStyle={indicatorStyle}
                />
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SubNavigationMap({
  links,
  onLinkClick,
  indicatorStyle = 'border',
}: Readonly<{
  links: SubNavigation[]
  onLinkClick?: React.MouseEventHandler<HTMLAnchorElement>
  indicatorStyle?: IndicatorStyle
}>) {
  const pathname = usePathname()

  // Helper function to check if a link or any of its children are active
  const isLinkActive = (link: SubNavigation): boolean => {
    // Ensure pathname is not null
    if (!pathname) return false;
    
    // Check if the current link matches the pathname
    if (link.href) {
      // Check exact match
      if (pathname === link.href) return true
      
      // Check with trailing slash
      if (pathname === link.href + '/') return true
      
      // Check if pathname starts with link.href (for nested routes)
      if (pathname.startsWith(link.href + '/')) return true
    }
    
    // Recursively check children links
    if (link.links && link.links.length > 0) {
      return link.links.some((childLink) => isLinkActive(childLink))
    }
    
    return false
  }

  // Initialize open state for each section
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})

  // Set initial open state based on active links
  // isLinkActive and links are stable per pathname change
  useEffect(() => {
    const initialOpenState: Record<string, boolean> = {}
    links.forEach((link) => {
      if (link.links) {
        const key = link.href ?? link.title
        initialOpenState[key] = isLinkActive(link)
      }
    })
    setOpenSections(initialOpenState)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Toggle section open/closed
  const toggleSection = (key: string, event: React.MouseEvent) => {
    event.preventDefault()
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }
  const router = useRouter()

  return (
    <ul
      role="list"
      className="mt-1 space-y-1 border-l border-slate-200 dark:border-slate-800"
    >
      {links.map((link) => {
        const key = link.href ?? link.title
        const isActive = isLinkActive(link)
        const isOpen = openSections[key] ?? false

        return (
          <li key={key} className="relative">
            {link.href && !link.links && (
              <ScrollLink
                href={link.href}
                onClick={onLinkClick}
                rel={link.href.startsWith('/docs/topics') ? 'nofollow' : undefined}
                className={clsx(
                  'flex min-h-9 w-full items-center py-1.5 pl-3.5 text-sm leading-5 before:pointer-events-none before:absolute before:top-1/2 before:-left-0.5 before:h-1 before:w-1 before:-translate-y-1/2 before:rounded-full',
                  
                  isActive
                    ? 'font-medium text-sky-700 before:bg-sky-500 dark:text-sky-300'
                    : 'text-slate-500 before:hidden before:bg-slate-300 hover:text-slate-600 hover:before:block dark:text-slate-400 dark:before:bg-slate-700 dark:hover:text-slate-300',
                )}
              >
                {link.title}
              </ScrollLink>
            )}
            {link.links && (
              <>
                <h3>
                <button
                  type="button"
                  className={clsx(
                    'ml-3.5 flex min-h-9 w-[calc(100%-0.875rem)] cursor-pointer items-center justify-between rounded-md py-1.5 pr-1 text-sm text-slate-900 transition-all hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/50 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 focus-visible:outline-none',
                    indicatorStyle === 'border' && [
                      'border-l-2',
                      isOpen
                        ? 'border-sky-200 dark:border-sky-800'
                        : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700',
                    ],
                  )}
                  aria-expanded={isOpen}
                  onClick={(e) => {
                    if (link.href) {
                      // Scroll to top before navigation
                      window.scrollTo(0, 0)
                      document.documentElement.scrollTop = 0
                      document.body.scrollTop = 0
                      router.push(link.href)
                    }
                    toggleSection(key, e);
                  }}
                >
                    <span className={clsx(isOpen ? "font-medium text-sky-700 dark:text-sky-300" : "text-slate-900 dark:text-white")}>{link.title}</span>
                    {/* Indicator based on selected style */}
                    {indicatorStyle === 'plusMinus' && (
                      <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-sm text-xs font-medium text-slate-400 transition-colors dark:text-slate-500">
                        {isOpen ? '⌃' : '⌄'}
                      </span>
                    )}

                    {indicatorStyle === 'chevron' && (
                      <span className="bg-opacity-30 dark:bg-opacity-30 hover:bg-opacity-50 dark:hover:bg-opacity-50 mr-2 flex h-4 w-4 items-center justify-center rounded bg-slate-200 text-xs text-slate-500 transition-all dark:bg-slate-700 dark:text-slate-400">
                        {isOpen ? '‹' : '›'}
                      </span>
                    )}

                    {indicatorStyle === 'border' && (
                      <span className="mr-2 flex h-4 w-4 items-center justify-center">
                        <span
                          className={clsx(
                            'h-2 w-2 rounded-sm bg-slate-300 transition-all dark:bg-slate-600',
                            isOpen ? 'opacity-70' : 'opacity-30',
                          )}
                        ></span>
                      </span>
                    )}
                </button>
                </h3>
                {isOpen && (
                  <div className="pl-4">
                    <SubNavigationMap
                      links={link.links}
                      onLinkClick={onLinkClick}
                      indicatorStyle={indicatorStyle}
                    />
                  </div>
                )}
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

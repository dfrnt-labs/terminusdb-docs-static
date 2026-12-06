"use client"

import clsx from "clsx"

import { useCallback, useEffect, useState } from "react"

import { type Section, type Subsection } from "@/lib/sections"
import { handleAnchorClick, SCROLL_OFFSET } from "@/utils/scroll"

interface TocTabProps {
  tableOfContents: Array<Section>
}

/**
 * Table of Contents tab content — shows heading links with scroll-spy highlighting.
 * Extracted from the original TableOfContents component for use within the tabbed sidebar.
 */
export function TocTab({ tableOfContents }: TocTabProps) {
  const [currentSection, setCurrentSection] = useState(tableOfContents[0]?.id)

  const getHeadings = useCallback((toc: Array<Section>) => {
    return toc
      .flatMap((node) => [node.id, ...node.children.map((child) => child.id)])
      .map((id) => {
        const el = document.getElementById(id)
        if (!el) return null
        const top = window.scrollY + el.getBoundingClientRect().top - SCROLL_OFFSET
        return { id, top }
      })
      .filter((x): x is { id: string; top: number } => x !== null)
  }, [])

  useEffect(() => {
    if (tableOfContents.length === 0) return
    let headings = getHeadings(tableOfContents)
    if (headings.length === 0) return
    function onScroll() {
      let top = window.scrollY
      let current = headings[0].id
      for (let heading of headings) {
        if (top >= heading.top - 10) {
          current = heading.id
        } else {
          break
        }
      }
      setCurrentSection(current)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener("scroll", onScroll)
    }
  }, [getHeadings, tableOfContents])

  function isActive(section: Section | Subsection) {
    if (section.id === currentSection) {
      return true
    }
    if (!section.children) {
      return false
    }
    return section.children.findIndex(isActive) > -1
  }

  if (tableOfContents.length === 0) {
    return (
      <p className="px-4 py-4 text-xs italic text-slate-400 dark:text-slate-500">
        This page has no sections.
      </p>
    )
  }

  const linkClass = (active: boolean, depth: number) =>
    clsx(
      "-ml-px block border-l py-1 pr-2 leading-5 transition-colors",
      depth ? "pl-6" : "pl-3",
      active
        ? "border-sky-500 text-sky-700 dark:border-sky-400 dark:text-sky-300"
        : "border-transparent text-slate-500 hover:border-slate-400 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-white",
    )

  return (
    <nav aria-label="Table of contents">
      <ol role="list" className="border-l border-slate-200 text-[13px] dark:border-slate-800">
        {tableOfContents.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} onClick={handleAnchorClick} className={linkClass(section.id === currentSection, 0)}>
              {section.title}
            </a>
            {section.children.length > 0 && (
              <ol role="list">
                {section.children.map((subSection) => (
                  <li key={subSection.id}>
                    <a href={`#${subSection.id}`} onClick={handleAnchorClick} className={linkClass(isActive(subSection), 1)}>
                      {subSection.title}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

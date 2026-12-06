"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import clsx from "clsx"

import { type Section } from "@/lib/sections"
import { useLocalStorage } from "@/lib/useLocalStorage"
import { TocTab } from "./TocTab"
import { BookmarksTab } from "./BookmarksTab"
import { SelectionTab } from "./SelectionTab"

// ── Types ───────────────────────────────────────────────────────────────────

type TabId = "toc" | "bookmarks" | "selection"

interface TabDef {
  id: TabId
  label: string
  panelId: string
  tabId: string
}

// ── Tab definitions ─────────────────────────────────────────────────────────

const TABS: TabDef[] = [
  { id: "toc", label: "On this page", panelId: "panel-toc", tabId: "tab-toc" },
  { id: "bookmarks", label: "Bookmarks", panelId: "panel-bookmarks", tabId: "tab-bookmarks" },
  { id: "selection", label: "Selection", panelId: "panel-selection", tabId: "tab-selection" },
]

// ── Component ───────────────────────────────────────────────────────────────

interface RightSidebarProps {
  tableOfContents: Array<Section>
  /** Additional content to render above the tabs (e.g. RecentBlogPosts) */
  topContent?: React.ReactNode
  /** Utility actions pinned below the rail content */
  bottomContent?: React.ReactNode
}

/**
 * Tabbed right sidebar — replaces the standalone TableOfContents and CollectionPanel.
 *
 * Three tabs:
 * - "On this page" — heading links with scroll-spy (default)
 * - "Bookmarks (N)" — persistent bookmarked pages from localStorage
 * - "Selection (N)" — ephemeral page selection from graph interactions
 *
 * Tab state is NOT persisted — always starts on "On this page" per spec.
 * ARIA: proper tablist/tab/tabpanel roles with keyboard navigation.
 */
export function RightSidebar({ tableOfContents, topContent, bottomContent }: RightSidebarProps) {
  const [activeTab, setActiveTab] = useState<TabId>("toc")
  const [state] = useLocalStorage()
  const tablistRef = useRef<HTMLDivElement>(null)

  const bookmarkCount = (state.bookmarks ?? []).length
  const selectionCount = (state.selection ?? []).length

  // Reset to TOC on navigation (via pathname change triggering re-render with new tableOfContents)
  useEffect(() => {
    setActiveTab("toc")
  }, [tableOfContents])

  // ── Keyboard navigation (Left/Right arrows between tabs) ──────────────────

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      const currentIndex = TABS.findIndex((t) => t.id === activeTab)
      let nextIndex: number | null = null

      if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % TABS.length
      } else if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
      } else if (event.key === "Home") {
        nextIndex = 0
      } else if (event.key === "End") {
        nextIndex = TABS.length - 1
      }

      if (nextIndex !== null) {
        event.preventDefault()
        const nextTab = TABS[nextIndex]
        setActiveTab(nextTab.id)
        // Move focus to the newly activated tab
        const nextButton = tablistRef.current?.querySelector(
          `#${nextTab.tabId}`,
        ) as HTMLButtonElement | null
        nextButton?.focus()
      }
    },
    [activeTab],
  )

  // ── Badge text ────────────────────────────────────────────────────────────

  function getBadge(tabId: TabId): string {
    if (tabId === "bookmarks" && bookmarkCount > 0) return String(bookmarkCount)
    if (tabId === "selection" && selectionCount > 0) return String(selectionCount)
    return ""
  }

  return (
    <div className="hidden xl:sticky xl:top-[4rem] xl:-mr-6 xl:block xl:h-[calc(100vh-4rem)] xl:flex-none xl:overflow-hidden xl:border-l xl:border-slate-200 xl:pt-16 xl:pr-6 xl:pl-6 dark:xl:border-slate-800">
      <div className="flex h-full w-60 flex-col">
        {/* Optional top content (e.g. RecentBlogPosts) */}
        {topContent && <div className="mb-6">{topContent}</div>}

        {/* Tab row */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Sidebar sections"
          className="flex flex-none items-end gap-3 border-b border-slate-200 dark:border-slate-800"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const badge = getBadge(tab.id)
            return (
              <button
                key={tab.id}
                id={tab.tabId}
                role="tab"
                aria-selected={isActive}
                aria-controls={tab.panelId}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKeyDown}
                className={clsx(
                  "-mb-px inline-flex items-center gap-1 border-b-2 pb-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  isActive
                    ? "border-sky-500 text-slate-900 dark:text-white"
                    : "cursor-pointer border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
                )}
              >
                {tab.label}
                {badge && (
                  <span
                    className={clsx(
                      "rounded-full px-1.5 text-[10px] leading-4 tabular-nums",
                      isActive
                        ? "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4">
{/* Tab panels */}
        <div
          id={TABS[0].panelId}
          role="tabpanel"
          aria-labelledby={TABS[0].tabId}
          hidden={activeTab !== "toc"}
          tabIndex={0}
        >
          {activeTab === "toc" && <TocTab tableOfContents={tableOfContents} />}
        </div>

        <div
          id={TABS[1].panelId}
          role="tabpanel"
          aria-labelledby={TABS[1].tabId}
          hidden={activeTab !== "bookmarks"}
          tabIndex={0}
        >
          {activeTab === "bookmarks" && <BookmarksTab />}
        </div>

        <div
          id={TABS[2].panelId}
          role="tabpanel"
          aria-labelledby={TABS[2].tabId}
          hidden={activeTab !== "selection"}
          tabIndex={0}
        >
          {activeTab === "selection" && <SelectionTab />}
        </div>
        </div>
        {bottomContent && <div className="-mx-6 flex-none border-t border-slate-200 bg-slate-50/70 px-6 pt-3 pb-5 dark:border-slate-800 dark:bg-slate-950/30">{bottomContent}</div>}
      </div>
    </div>
  )
}

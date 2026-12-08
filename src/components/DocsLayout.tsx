'use client'

import { type Node } from '@markdoc/markdoc'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { DocsHeader } from '@/components/DocsHeader'
import { PageFooterMetadata } from '@/components/PageFooterMetadata'
import { PrevNextLinks } from '@/components/PrevNextLinks'
import { Prose } from '@/components/Prose'
import { RecentBlogPosts } from '@/components/RecentBlogPosts'
import { RightSidebar } from '@/components/RightSidebar'
import { SimilarDocs } from '@/components/SimilarDocs'
import { DocsActions } from '@/components/DocsActions'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { TableCellCopy } from '@/components/TableCellCopy'
import {
  FAQ_HEADING,
  FAQ_ID,
  FaqSection,
  JsonLd,
  buildJsonLd,
  faqIds,
  normalizeFaq,
} from '@/components/PageStructuredData'
import { collectSections } from '@/lib/sections'
import { getPageDates } from '@/lib/gitDates'
import { scrollToHashOnLoad } from '@/utils/scroll'

export function DocsLayout({
  children,
  frontmatter: { title, tags, faq: rawFaq, techArticle, nextjs, draft, status, date },
  nodes,
}: {
  children: React.ReactNode
  frontmatter: {
    title?: string
    tags?: string[]
    faq?: unknown
    techArticle?: boolean
    nextjs?: { metadata?: Record<string, any> }
    draft?: boolean
    status?: string
    date?: string | Date
  }
  nodes: Array<Node>
}) {
  const pathname = usePathname()
  const isBlogPage = pathname?.startsWith('/blog/')
  const isHomePage = pathname === '/' || pathname === ''
  const showRecentPosts = isBlogPage || isHomePage
  // Draft pages are not copied to out/ as raw page.md (see
  // scripts/export-page-markdown.mjs), so do not link to it.
  const hasRawMarkdown = !(draft === true || status === 'draft')
  let tableOfContents = collectSections(nodes)

  // Derive page slug for git dates lookup (e.g. "/docs/woql-basics/" → "docs/woql-basics")
  const rawSlug = pathname?.startsWith('/') ? pathname.slice(1) : pathname ?? ''
  const pageSlug = rawSlug.endsWith('/') ? rawSlug.slice(0, -1) : rawSlug
  const gitDates = getPageDates(pageSlug)
  // A front-matter `date` (blog posts) is the original publish date. Git
  // then only tells us when the page was last changed here, so a restored
  // old post shows "Published <original> · Updated <restore date>".
  const frontmatterDate =
    date instanceof Date
      ? date.toISOString().slice(0, 10)
      : typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)
        ? date.slice(0, 10)
        : null
  const pageDates = frontmatterDate
    ? { created: frontmatterDate, updated: gitDates.updated }
    : gitDates

  // Optional FAQ and JSON-LD from front matter (see PageStructuredData.tsx)
  const faq = normalizeFaq(rawFaq)
  if (faq.length > 0) {
    const ids = faqIds(faq)
    tableOfContents = [
      ...tableOfContents,
      {
        level: 2,
        id: FAQ_ID,
        title: FAQ_HEADING,
        children: faq.map((item, i) => ({
          level: 3,
          id: ids[i],
          title: item.question,
        })),
      },
    ]
  }
  const jsonLd = buildJsonLd({
    title,
    metadata: nextjs?.metadata,
    faq,
    techArticle: techArticle === true,
    created: pageDates.created,
    updated: pageDates.updated,
  })

  // Handle hash scroll on page load and hashchange events
  useEffect(() => {
    // Hash links scroll to their section; plain navigations start at the
    // top like a fresh page load.
    if (window.location.hash) scrollToHashOnLoad()
    else window.scrollTo(0, 0)
    
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1)
      if (hash) {
        const { scrollToAnchor } = require('@/utils/scroll')
        scrollToAnchor(hash, { updateUrl: false })
      }
    }
    
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [pathname])

  return (
    <>
      <main className="max-w-2xl min-w-0 flex-auto px-4 py-16 lg:max-w-none lg:pr-0 lg:pl-8 xl:px-16">
        <article className="figure-reset">
          <DocsHeader
            title={title}
            hasRawMarkdown={hasRawMarkdown}
            updatedDate={
              pageDates.updated && pageDates.updated.slice(0, 10) !== pageDates.created?.slice(0, 10)
                ? pageDates.updated
                : null
            }
          />
          <Prose>
            {children}
            <FaqSection faq={faq} />
          </Prose>
          <JsonLd data={jsonLd} />
          <TableCellCopy />
        </article>
        <PageFooterMetadata
          tags={tags}
          createdDate={pageDates.created}
          updatedDate={null}
        />
        <div className="mt-12 flex flex-col gap-8 border-t border-slate-200 pt-8 xl:hidden dark:border-slate-800">
          <DocsActions hasRawMarkdown={hasRawMarkdown} />
        </div>
        <NewsletterSignup />
        <PrevNextLinks />
        <SimilarDocs />
      </main>
      <RightSidebar
        tableOfContents={tableOfContents}
        topContent={showRecentPosts ? <RecentBlogPosts /> : undefined}
        bottomContent={<DocsActions compact hasRawMarkdown={hasRawMarkdown} />}
      />
    </>
  )
}

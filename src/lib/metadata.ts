import { Metadata } from 'next'

const DEFAULT_OG_IMAGE = 'https://terminusdb.com/images/og-terminusdb-docs.jpg'
const SITE_URL = 'https://terminusdb.com'
const SITE_NAME = 'TerminusDB'

interface MetadataInput {
  title?: string
  description?: string
  canonical?: string
  keywords?: string
  date?: string
  author?: string
  openGraph?: any
  twitter?: any
}

/**
 * Generates complete OpenGraph and Twitter card metadata with sensible defaults
 * when fields are missing from the frontmatter.
 */
export function generateMetadata(input: MetadataInput = {}): Metadata {
  const title = input.title || 'TerminusDB, Document Graph Database with Git-for-data'
  const description = input.description || 'TerminusDB is the Semantic Document Graph Database; a model-based, in-memory, and distributed RDF and JSON graph database with git-for-data collaboration'
  const canonical = input.canonical || SITE_URL
  
  // Bare-string image entries carry no dimensions or alt text, which the
  // validators LinkedIn and Facebook use require on the first image.
  const normalizeImages = (images: any) => {
    const list = Array.isArray(images) ? images : [images]
    return list.filter(Boolean).map((entry: any) =>
      typeof entry === 'string'
        ? { url: entry, width: 1200, height: 630, alt: `${SITE_NAME} - Git-for-Data Graph Database` }
        : { width: 1200, height: 630, alt: `${SITE_NAME} - Git-for-Data Graph Database`, ...entry },
    )
  }

  // Build OpenGraph metadata with defaults
  const openGraph: any = {
    title: input.openGraph?.title || title,
    description: input.openGraph?.description || description,
    url: input.openGraph?.url || canonical,
    siteName: input.openGraph?.siteName || SITE_NAME,
    images: normalizeImages(input.openGraph?.images || [DEFAULT_OG_IMAGE]),
    locale: input.openGraph?.locale || 'en_US',
    type: input.openGraph?.type || 'article',
  }

  // LinkedIn's card inspector reads author and publish date only from the
  // article-specific OpenGraph properties.
  if (openGraph.type === 'article') {
    openGraph.authors = input.openGraph?.authors || [input.author || `${SITE_NAME} team`]
    const publishedTime = input.openGraph?.publishedTime || input.date
    if (publishedTime) openGraph.publishedTime = publishedTime
  }

  // Build Twitter card metadata with defaults
  const twitter = {
    card: input.twitter?.card || 'summary_large_image',
    title: input.twitter?.title || title,
    description: input.twitter?.description || description,
    images: input.twitter?.images || [DEFAULT_OG_IMAGE],
    site: input.twitter?.site || '@terminusdb',
  }

  return {
    title,
    description,
    keywords: input.keywords,
    alternates: {
      canonical,
    },
    openGraph,
    twitter,
  }
}

/**
 * Merges frontmatter metadata with auto-generated defaults.
 * Only generates missing fields, preserving any explicitly set values.
 */
export function enhanceMetadata(frontmatterMetadata: any): Metadata {
  if (!frontmatterMetadata) {
    return generateMetadata()
  }

  const input: MetadataInput = {
    title: frontmatterMetadata.title,
    description: frontmatterMetadata.description,
    canonical: frontmatterMetadata.alternates?.canonical,
    keywords: frontmatterMetadata.keywords,
    openGraph: frontmatterMetadata.openGraph,
    twitter: frontmatterMetadata.twitter,
  }

  return generateMetadata(input)
}

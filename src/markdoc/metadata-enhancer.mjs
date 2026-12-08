import { createLoader } from 'simple-functional-loader'
import yaml from 'js-yaml'

const DEFAULT_OG_IMAGE = 'https://terminusdb.com/images/og-terminusdb-docs.jpg'
const SITE_URL = 'https://terminusdb.com'
const SITE_NAME = 'TerminusDB'

function getDefaultImage() {
  return {
    url: DEFAULT_OG_IMAGE,
    width: 1200,
    height: 630,
    alt: `${SITE_NAME} - Git-for-Data Graph Database`,
  }
}

function normalizeOgImages(images) {
  const list = Array.isArray(images) ? images : [images]
  return list.filter(Boolean).map((entry) =>
    typeof entry === 'string'
      ? { ...getDefaultImage(), url: entry }
      : { ...getDefaultImage(), ...entry },
  )
}

function enhanceOpenGraph(metadata, title, description, canonical, frontmatter) {
  if (metadata.openGraph) {
    // Partial blocks still need normalization: bare-string images carry no
    // dimensions or alt text, and LinkedIn reads author/publish date only
    // from the article-specific properties.
    metadata.openGraph.images = normalizeOgImages(
      metadata.openGraph.images || [DEFAULT_OG_IMAGE],
    )
    metadata.openGraph.url = metadata.openGraph.url || canonical
    metadata.openGraph.siteName = metadata.openGraph.siteName || SITE_NAME
    if ((metadata.openGraph.type || 'article') === 'article') {
      metadata.openGraph.authors =
        metadata.openGraph.authors || [frontmatter.author || `${SITE_NAME} team`]
      const publishedTime = metadata.openGraph.publishedTime || frontmatter.date
      if (publishedTime) metadata.openGraph.publishedTime = publishedTime
    }
    return true
  }

  metadata.openGraph = {
    title,
    description,
    url: canonical,
    siteName: SITE_NAME,
    images: [getDefaultImage()],
    locale: 'en_US',
    type: 'article',
    authors: [frontmatter.author || `${SITE_NAME} team`],
    ...(frontmatter.date ? { publishedTime: frontmatter.date } : {}),
  }
  return true
}

function enhanceTwitterCard(metadata, title, description) {
  if (metadata.twitter) {
    return false
  }
  
  metadata.twitter = {
    card: 'summary_large_image',
    title,
    description,
    images: [DEFAULT_OG_IMAGE],
    site: '@terminusdb',
  }
  return true
}

/**
 * Enhances frontmatter metadata by adding OpenGraph and Twitter cards
 * when they're missing from the markdown files.
 */
function enhanceFrontmatter(content, filePath) {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/)
  
  if (!frontmatterMatch) {
    return content
  }

  const frontmatterText = frontmatterMatch[1]
  let frontmatter
  
  try {
    frontmatter = yaml.load(frontmatterText)
  } catch (e) {
    console.warn(`Failed to parse frontmatter in ${filePath}:`, e.message)
    return content
  }

  if (!frontmatter?.nextjs?.metadata) {
    return content
  }

  const metadata = frontmatter.nextjs.metadata

  // Draft pages must never be indexed, even if reachable.
  const isDraft = frontmatter.draft === true || frontmatter.status === 'draft'
  const robotsModified = isDraft && !metadata.robots
  if (robotsModified) metadata.robots = 'noindex, nofollow'

  const title = metadata.title || 'TerminusDB, Document Graph Database with Git-for-data'
  const description = metadata.description || 'TerminusDB is the Semantic Document Graph Database; a model-based, in-memory, and distributed RDF and JSON graph database with git-for-data collaboration'
  const canonical = metadata.alternates?.canonical || SITE_URL

  const ogModified = enhanceOpenGraph(metadata, title, description, canonical, frontmatter)
  const twitterModified = enhanceTwitterCard(metadata, title, description)

  if (!ogModified && !twitterModified && !robotsModified) {
    return content
  }

  const newFrontmatter = yaml.dump(frontmatter, {
    lineWidth: -1,
    noRefs: true,
  })
  
  return content.replace(
    /^---\n[\s\S]*?\n---/,
    `---\n${newFrontmatter}---`
  )
}

/**
 * Webpack loader that enhances metadata in Markdoc files
 */
export function createMetadataEnhancerLoader() {
  return createLoader(function (source) {
    const filePath = this.resourcePath
    
    // Only process .md files
    if (!filePath.endsWith('.md')) {
      return source
    }

    return enhanceFrontmatter(source, filePath)
  })
}

/**
 * Next.js config wrapper that adds metadata enhancement
 */
export default function withMetadataEnhancer(nextConfig = {}) {
  return {
    ...nextConfig,
    webpack(config, options) {
      // Add loader for markdown files
      config.module.rules.push({
        test: /\.md$/,
        use: [createMetadataEnhancerLoader()],
      })

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options)
      }

      return config
    }
  }
}

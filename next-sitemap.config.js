const fs = require('fs')
const path = require('path')

/**
 * Load build-time-extracted git dates so the sitemap can publish accurate
 * <lastmod> values per page rather than the build timestamp. The JSON is
 * produced by `scripts/generate-git-dates.mjs` during the prebuild step.
 *
 * Keys are route slugs without leading/trailing slashes:
 *   "" → home page
 *   "docs/foo" → /docs/foo/
 *   "blog/bar" → /blog/bar/
 */
function loadGitDates() {
  const datesPath = path.join(__dirname, 'src', 'data', 'gitDates.json')
  try {
    return JSON.parse(fs.readFileSync(datesPath, 'utf8'))
  } catch {
    return {}
  }
}

const gitDates = loadGitDates()

/**
 * Collect route slugs of draft pages (frontmatter `draft: true` or
 * `status: draft`). Drafts are excluded from the sitemap — they are
 * placeholders, not publishable content.
 */
function loadDraftSlugs() {
  const docsDir = path.join(__dirname, 'src', 'app', 'docs')
  const drafts = new Set()
  try {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          if (!entry.name.startsWith('.')) walk(full)
        } else if (entry.name === 'page.md') {
          const content = fs.readFileSync(full, 'utf8')
          const fm = content.match(/^---\n([\s\S]*?)\n---/)
          if (
            fm &&
            (/^draft:\s*true\s*$/m.test(fm[1]) ||
              /^status:\s*draft\s*$/m.test(fm[1]))
          ) {
            drafts.add(path.relative(docsDir, dir).split(path.sep).join('/'))
          }
        }
      }
    }
    walk(docsDir)
  } catch {
    // Missing docs dir — nothing to exclude.
  }
  return drafts
}

const draftSlugs = loadDraftSlugs()

/**
 * Collect redirect sources from next.config.mjs. A URL that redirects
 * should not be in the sitemap; only its destination should.
 */
function loadRedirectSlugs() {
  const slugs = new Set()
  try {
    const cfg = fs.readFileSync(path.join(__dirname, 'next.config.mjs'), 'utf8')
    for (const m of cfg.matchAll(/source:\s*'([^']+)'/g)) {
      slugs.add(m[1].replace(/^\/+|\/+$/g, ''))
    }
  } catch {
    // No next.config.mjs — nothing to exclude.
  }
  return slugs
}

const redirectSlugs = loadRedirectSlugs()

/**
 * Convert a sitemap absolute URL to a route slug compatible with the
 * gitDates index. Examples:
 *   https://terminusdb.com/                  → ""
 *   https://terminusdb.com/docs/foo/         → "docs/foo"
 *   https://terminusdb.com/blog/bar/         → "blog/bar"
 */
function urlToSlug(loc) {
  try {
    // next-sitemap passes transform() a relative path (/docs/foo/), but be
    // tolerant of absolute URLs too.
    const pathname = loc.startsWith('http') ? new URL(loc).pathname : loc
    return pathname.replace(/^\/+/, '').replace(/\/+$/, '')
  } catch {
    return ''
  }
}

/**
 * next-sitemap 4.x (static export) builds each URL from the HTML file path
 * with `.replace('index', '')`. That removes the FIRST "index" in the path,
 * not the file name. So /docs/index-your-data/index.html becomes
 * /docs/-your-data/index, which is a 404. Put "index" back where the real
 * exported page exists. Returns null if no real page matches.
 */
function repairIndexLoc(loc) {
  const isAbsolute = loc.startsWith('http')
  const pathname = isAbsolute ? new URL(loc).pathname : loc
  const m = pathname.match(/^(.*)\/index\/?$/)
  if (!m) return loc
  const broken = m[1]
  for (let i = 0; i <= broken.length; i++) {
    const candidate = broken.slice(0, i) + 'index' + broken.slice(i)
    if (fs.existsSync(path.join(__dirname, 'out', candidate, 'index.html'))) {
      const fixed = candidate.replace(/\/+$/, '') + '/'
      return isAbsolute ? new URL(fixed, loc).toString() : fixed
    }
  }
  return null
}

/** @type {import('next-sitemap').IConfig} */
// Main AI crawlers explicitly allowed — GEO/AEO visibility is a goal.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'meta-ExternalAgent',
  'Meta-ExternalFetcher',
  'Amazonbot',
  'CCBot',
  'Bytespider',
  'cohere-ai',
  'MistralAI-User',
  'DuckAssistBot',
  'AI2Bot',
]

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://terminusdb.com/',
  generateRobotsTxt: true, // (optional)
  output: 'export',
  trailingSlash: true,

  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/' })),
    ],
  },

  /**
   * Override <lastmod> with the git "last modified" date for the page when
   * we have one. Pages without a tracked git history fall back to
   * next-sitemap's default (build time), which is the previous behaviour.
   */
  // Exclude /docs/topics/* from the sitemap to avoid content dilution.
  // /preview/* holds unpublished review pages and is never listed.
  // These are navigational aggregation pages (tag indexes, topic graph),
  // not canonical content pages.
  exclude: [
    '/docs/topics',
    '/docs/topics/*',
    '/contact/thanks',
    '/preview',
    '/preview/*',
  ],

  transform: async (config, rawLoc) => {
    const loc = repairIndexLoc(rawLoc)
    if (loc === null) return null
    const slug = urlToSlug(loc)

    // Defensive: also skip topics paths in case the exclude glob misses
    // trailing-slash variants.
    if (
      slug === 'contact/thanks' ||
      slug === '404' ||
      slug === 'preview' ||
      slug.startsWith('preview/')
    ) {
      return null
    }

    if (slug === 'docs/topics' || slug.startsWith('docs/topics/')) {
      return null
    }

    // Redirect sources never appear in the sitemap.
    if (redirectSlugs.has(slug)) {
      return null
    }

    // Draft pages never appear in the sitemap.
    if (slug.startsWith('docs/') && draftSlugs.has(slug.slice(5))) {
      return null
    }

    const entry = gitDates[slug]
    const gitUpdated = entry && entry.updated ? entry.updated : null

    return {
      loc,
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod: gitUpdated || new Date().toISOString(),
      alternateRefs: config.alternateRefs ?? [],
    }
  },
}

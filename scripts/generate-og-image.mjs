// Generates public/images/og-terminusdb.jpg and og-terminusdb-docs.jpg — the 1200x630 social share card.
// Run manually when the brand changes: node scripts/generate-og-image.mjs
// Uses the same headless Chrome prerequisite as scripts/prerender-mermaid.mjs.
import fs from 'node:fs'
import puppeteer from 'puppeteer'

const logo = fs.readFileSync('src/images/TerminusDB-Logo.svg', 'utf8')
const cowduck = fs.readFileSync('public/images/cowduck-mascot.png').toString('base64')
const lexend = fs.readFileSync('src/fonts/lexend.woff2').toString('base64')

function cardHtml({ headline, accent, subline }) { return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Lexend; src: url(data:font/woff2;base64,${lexend}) format('woff2'); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; font-family: Lexend, sans-serif; position: relative;
  background: radial-gradient(900px 500px at 78% 18%, rgba(14,165,233,0.22), transparent 60%),
              radial-gradient(700px 480px at 12% 92%, rgba(61,85,162,0.35), transparent 65%),
              #020617; }
.grid { position: absolute; inset: 0; opacity: 0.5;
  background-image: linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px);
  background-size: 48px 48px; }
.content { position: relative; display: flex; height: 100%; padding: 72px 80px; align-items: center; }
.left { flex: 1; }
.logo { width: 340px; margin-bottom: 56px; }
.logo svg { width: 100%; height: auto; }
h1 { color: #f8fafc; font-size: 57px; line-height: 1.12; font-weight: 600; letter-spacing: -0.01em; max-width: 640px; }
h1 .accent { color: #38bdf8; }
p { color: #94a3b8; font-size: 26px; line-height: 1.45; margin-top: 26px; max-width: 600px; }
.url { position: absolute; left: 80px; bottom: 56px; color: #64748b; font-size: 22px; letter-spacing: 0.02em; }
.url b { color: #38bdf8; font-weight: 600; }
.duck-wrap { position: relative; margin-left: 48px; margin-right: 8px; align-self: center; flex: none; }
.duck-glow { position: absolute; inset: -40px -30px; border-radius: 50%; background: radial-gradient(closest-side, rgba(56,189,248,0.16), transparent); }
.duck { position: relative; height: 452px; filter: drop-shadow(0 24px 48px rgba(2,6,23,0.65)); }
.sign-cover { position: absolute; left: 11%; top: 70.6%; width: 78%; height: 8.6%; background: #fff; display: flex; align-items: center; justify-content: center; }
.sign-cover svg { width: 78%; height: 82%; }
</style></head><body>
<div class="grid"></div>
<div class="content">
  <div class="left">
    <div class="logo">${logo}</div>
    <h1>${headline} <span class="accent">${accent}</span></h1>
    <p>${subline}</p>
  </div>
  <div class="duck-wrap"><div class="duck-glow"></div><img class="duck" src="data:image/png;base64,${cowduck}" alt=""><div class="sign-cover"><svg viewBox="0 0 100 36" fill="none" aria-hidden="true">
<path d="M8 10 H52" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
<path d="M8 26 H24 C40 26 40 10 56 10 H92" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round"/>
<path d="M62 10 C74 10 74 26 88 26" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round" opacity="0"/>
<circle cx="8" cy="10" r="4.6" fill="#fff" stroke="#1e293b" stroke-width="3"/>
<circle cx="30" cy="10" r="4.6" fill="#fff" stroke="#1e293b" stroke-width="3"/>
<circle cx="8" cy="26" r="4.6" fill="#fff" stroke="#0ea5e9" stroke-width="3"/>
<circle cx="52" cy="10" r="4.6" fill="#0ea5e9" stroke="#0ea5e9" stroke-width="2"/>
<circle cx="92" cy="10" r="4.6" fill="#fff" stroke="#1e293b" stroke-width="3"/>
</svg></div></div>
</div>
<div class="url"><b>terminusdb.com</b> — open source, Apache-2.0</div>
</body></html>`
}

async function launch() {
  try {
    return await puppeteer.launch({ args: ['--no-sandbox'] })
  } catch (e) {
    if (/error while loading shared libraries/.test(e.message || '')) {
      console.error('Chrome system libraries missing — see CONTRIBUTING.md prerequisites (libnss3 libnspr4 libasound2t64)')
      process.exit(1)
    }
    if (!/Could not find Chrome|executable/i.test(e.message || '')) throw e
    const { execFileSync } = await import('node:child_process')
    execFileSync('npx', ['puppeteer', 'browsers', 'install', 'chrome'], { stdio: 'inherit' })
    return await puppeteer.launch({ args: ['--no-sandbox'] })
  }
}

const variants = [
  ['og-terminusdb.jpg', {
    headline: 'The knowledge graph database with',
    accent: 'version control',
    subline: 'Branch, diff, merge and hybrid-search every commit — documents, graph and vectors in one database.',
  }],
  ['og-terminusdb-docs.jpg', {
    headline: 'TerminusDB',
    accent: 'documentation',
    subline: 'Guides, references and examples for the knowledge graph database with version control.',
  }],
]

const browser = await launch()
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 })
for (const [file, content] of variants) {
  await page.setContent(cardHtml(content), { waitUntil: 'networkidle0' })
  await page.screenshot({ path: `public/images/${file}`, type: 'jpeg', quality: 88 })
  console.log(`Wrote public/images/${file} (2400x1260, retina 1200x630)`)
}
await browser.close()

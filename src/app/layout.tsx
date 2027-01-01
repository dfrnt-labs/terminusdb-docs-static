import { type Metadata } from 'next'
import { Inter } from 'next/font/google'
import localFont from 'next/font/local'
import clsx from 'clsx'

import { Providers } from '@/app/providers'
import { Layout } from '@/components/Layout'
import { AbRouteSync } from '@/components/AbRouteSync'
import { PlausibleAnalytics } from '@/components/PlausibleAnalytics'
import { ConsentBanner } from '@/components/ConsentBanner'
import abTests from '@/config/ab-tests.json'
import { abScript, abStyle } from '@/lib/ab'
import { PAGESENSE_SRC } from '@/lib/consent'

// import '@/styles/globals.css'
import '@/styles/tailwind.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-inter',
})

// Use local version of Lexend so that we can use OpenType features
const lexend = localFont({
  src: '../fonts/lexend.woff2',
  display: 'optional',
  variable: '--font-lexend',
})

export const metadata: Metadata = {
  title: {
    template: '%s',
    default: 'TerminusDB, Document Graph Database with Git-for-data',
  },
  description:
    'TerminusDB is a Semantic Document Graph Database; model-based, in-memory and distributed RDF+JSON knowledge graph database with git-for-data collaboration',
  metadataBase: new URL('https://terminusdb.com'),
  // Default share card. Pages without their own openGraph images inherit
  // this one; regenerate it with scripts/generate-og-image.mjs.
  openGraph: {
    siteName: 'TerminusDB',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: 'https://terminusdb.com/images/og-terminusdb.jpg',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'TerminusDB — the knowledge graph database with version control',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [
      'https://terminusdb.com/images/og-terminusdb.jpg',
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={clsx('h-full antialiased', inter.variable, lexend.variable)}
      suppressHydrationWarning
    >
      <head>
        {/* Keep history URLs same-origin when the page is served through a proxy
            that injects <base href="https://terminusdb.com/..."> (e.g. Zoho PageSense
            heatmap editor at pagesense-proxy.eu). Next.js calls history.replaceState
            with a relative URL, which resolves against <base> to terminusdb.com and
            throws a SecurityError. Must run before the Next.js runtime. No-op when the
            URL is already same-origin. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=window.history;if(!h)return;function fix(url){if(url==null)return url;try{var u=new URL(String(url),document.baseURI);if(u.origin!==location.origin)return location.origin+u.pathname+u.search+u.hash}catch(e){}return url}['pushState','replaceState'].forEach(function(m){var orig=h[m];if(typeof orig!=='function')return;h[m]=function(state,title,url){try{return arguments.length>2?orig.call(this,state,title,fix(url)):orig.apply(this,arguments)}catch(e){if(e&&e.name==='SecurityError')return;throw e}}})})()`,
          }}
        />
        {/* Reload once when a deploy leaves a cached page pointing at chunks
            that no longer exist; mirrors src/lib/chunk-error.ts. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function reloadOnce(){var key='tdb-chunk-reload:'+location.pathname+location.search;try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch(e){return}location.reload()}function matches(error,message){var name=error&&error.name,text=message||(typeof error==='string'?error:error&&error.message)||'';return name==='ChunkLoadError'||text.indexOf('Loading chunk')!==-1||text.indexOf('Loading CSS chunk')!==-1||text.indexOf('Failed to fetch dynamically imported module')!==-1||text.indexOf('error loading dynamically imported module')!==-1||text.indexOf('Importing a module script failed')!==-1}window.addEventListener('error',function(event){var target=event.target,tag=target&&target.tagName,url=target&&(target.src||target.href);if((tag==='SCRIPT'||tag==='LINK')&&typeof url==='string'&&url.indexOf('/_next/static/')!==-1){reloadOnce();return}if(matches(event.error,event.message))reloadOnce()},true);window.addEventListener('unhandledrejection',function(event){if(matches(event.reason))reloadOnce()})})()`,
          }}
        />
        {/* Events are part of the commercial home page. Static HTML cannot know
            the final client route during prerendering, so hide the bar before
            first paint everywhere else; client navigation can still animate it out. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.announcement=location.pathname==='/'?'show':'hide'`,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `html[data-announcement=hide] [data-announcement-bar]{display:none!important}`,
          }}
        />
        {/* Reveals the SSR'd consent banner before hydration. Zoho verification
            needs an executable script; window.opener confines the consent exception
            to its popup. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var c=JSON.parse(localStorage.getItem('tdb-consent')),z=!!(window.opener&&/[?&]ps_verifyscript=/.test(location.search));if(!(c&&c.v===1&&typeof c.analytics==='boolean'&&typeof c.at==='string'))document.documentElement.dataset.consentVisible='';if(z){var s=document.createElement('script');s.id='pagesense-script';s.async=true;s.src=${JSON.stringify(PAGESENSE_SRC)};document.head.appendChild(s)}}catch(e){document.documentElement.dataset.consentVisible=''}`,
          }}
        />
        {/* A/B assignment before first paint; no cookie or storage (see src/lib/ab.ts). */}
        <style dangerouslySetInnerHTML={{ __html: abStyle(abTests) }} />
        <script dangerouslySetInnerHTML={{ __html: abScript(abTests) }} />
        {/* Zoho verification looks for this URL; text/plain exposes the consent-gated installation without fetching or executing it. */}
        <script type="text/plain" async src={PAGESENSE_SRC} />
      </head>
      <body className="flex min-h-full bg-white dark:bg-slate-900">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
        <AbRouteSync />
        <PlausibleAnalytics />
        <ConsentBanner />
      </body>
    </html>
  )
}

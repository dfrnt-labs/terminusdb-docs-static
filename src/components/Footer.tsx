import Link from 'next/link'

import { TrackedLink } from '@/components/TrackedLink'
import { CtaLink } from '@/components/CtaLink'
import { CookieSettingsButton } from '@/components/ConsentBanner'

// Footer link configuration - easily maintainable
const footerLinks = {
  gettingStarted: [
    { title: 'Introduction', href: '/docs/start-here' },
    { title: 'Quickstart', href: '/docs/get-started' },
    { title: 'Install Docker', href: '/docs/install-terminusdb-as-a-docker-container' },
  ],
  developers: [
    { title: 'JavaScript Client', href: '/docs/use-the-javascript-client' },
    { title: 'Python Client', href: '/docs/use-the-python-client' },
    { title: 'GraphQL Queries', href: '/docs/how-to-query-with-graphql' },
    { title: 'WOQL Queries', href: '/docs/how-to-query-with-woql' },
  ],
  learn: [
    { title: 'What is TerminusDB?', href: '/docs/terminusdb-explanation' },
    { title: 'Documents & Schema', href: '/docs/documents-explanation' },
    { title: 'Version Control', href: '/docs/use-the-collaboration-features' },
    { title: 'Datalog & WOQL', href: '/docs/woql-explanation' },
    { title: 'Vector Search', href: '/vector-search/' },
  ],
  reference: [
    { title: 'JavaScript API', href: '/docs/javascript/' },
    { title: 'Python API', href: '/docs/python/' },
    { title: 'Schema Reference', href: '/docs/schema-reference-guide' },
    { title: 'CLI Reference', href: '/docs/terminusdb-cli-commands' },
    { title: 'Search', href: '/search/' },
  ],
  dfrnt: [
    { title: 'Who Maintains TerminusDB', href: '/docs/about-gettier' },
    { title: 'About Gettier', href: 'https://gettier.ai' },
    { title: 'Support', href: 'https://support.dfrnt.com' },
    { title: 'Privacy Policy', href: 'https://gettier.ai/privacy' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5 lg:gap-12">
          {/* Getting Started */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Getting Started
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.gettingStarted.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Developers */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Developers
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.developers.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Learn */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Learn
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.learn.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Reference */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Reference
            </h2>
            <ul className="mt-4 space-y-3">
              {footerLinks.reference.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* DFRNT Links */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Gettier
            </h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/contact/"
                  className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  Contact Us
                </Link>
              </li>
              {footerLinks.dfrnt.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="cursor-pointer text-sm text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400" />
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-800">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            {/* Brand & Copyright */}
            <div className="flex flex-col items-center gap-4 md:flex-row md:gap-6">
              <Link
                href="/"
                className="text-xl font-bold text-slate-900 transition-colors hover:text-sky-600 dark:text-white dark:hover:text-sky-400"
              >
                TerminusDB
              </Link>
              <div className="flex flex-col gap-1">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  © {new Date().getFullYear()} <a href="https://gettier.ai" target="_blank" className="text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400">Gettier</a>. All rights reserved. 
                </p>
              </div>
            </div>

            {/* Social & External Links */}
            <div className="flex items-center gap-6">
              <TrackedLink
                id="btn-sitewide-footer-github"
                href="https://github.com/terminusdb/terminusdb"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                aria-label="TerminusDB on GitHub"
              >
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    clipRule="evenodd"
                  />
                </svg>
              </TrackedLink>
              <TrackedLink
                href="https://discord.gg/GZ5gaCmBHc"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                aria-label="Discord"
              >
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </TrackedLink>
              <CtaLink
                href="/docs/cloud"
                className="rounded-md bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sky-600 hover:shadow-md dark:bg-sky-500 dark:text-slate-900 dark:hover:bg-sky-400"
              >
                Try TerminusDB Cloud
              </CtaLink>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

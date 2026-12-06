import { ScrollLink } from '@/components/ScrollLink'

const cols = [
  ['Product', [['Overview','/product/'],['Pricing','/pricing/'],['Enterprise','/enterprise/'],['Vector search','/docs/versioned-search/']]],
  ['Developers', [['Quickstart','/docs/get-started/'],['Documentation','/docs/start-here/'],['AI agents','/docs/knowledge-graph-for-ai-agents/'],['Search','/search/']]],
  ['Company', [['Who maintains TerminusDB','/docs/about-gettier/'],['Gettier','https://gettier.ai/?utm_source=terminusdb'],['Talk to us','/contact/'],['Support','https://support.dfrnt.com']]],
] as const

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        {cols.map(([title, links]) => <div key={title}><h2 className="text-sm font-semibold text-slate-950 dark:text-white">{title}</h2><ul className="mt-4 space-y-3">{links.map(([label, href]) => <li key={href}><ScrollLink href={href} className="text-sm text-slate-600 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300">{label}</ScrollLink></li>)}</ul></div>)}
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">TerminusDB is open source. Commercial support and platform work are provided by Gettier.</div>
    </footer>
  )
}

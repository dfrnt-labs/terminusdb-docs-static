'use client'

import { Fragment, useRef, useState } from 'react'
import clsx from 'clsx'
import { Highlight } from 'prism-react-renderer'

import { Button, buttonClass } from '@/components/Button'
import { TrackedLink } from '@/components/TrackedLink'
import { FreshnessIndicator } from '@/components/FreshnessIndicator'
import { HeroBackground } from '@/components/HeroBackground'
import { trackEvent } from '@/lib/analytics'
import { countPagesUpdatedThisMonth } from '@/lib/freshnessCount'
// Decorative glows, sampled from the retired blur-*.webp images.
// Pure CSS keeps them off the LCP path — a background-image counts as an
// LCP candidate and can out-paint the hero text.
const blurCyan =
  'radial-gradient(circle, rgb(35 209 241 / 20%), transparent 70%)'
const blurIndigo =
  'radial-gradient(circle, rgb(127 142 246 / 20%), transparent 70%)'

const codeLanguage = 'typescript'
const personCode = `{
  "@type": "Person",
  "@id": "Person/IE010103",
  name: "John Doe",
  role: "Role/KnowledgeNinja",
  email: "john.doe@RustyGearsInc.com"
}`
const roleCode = `{
  "@type": "Role",
  "@id": "Role/KnowledgeNinja",
  skills: ["branch", "merge", "time-travel", "datalog"],
  note: "You found a hidden CowDuck link." +
    "That's graph traversal. You're hired."
}`

const tabs = [
  { id: 'person', name: 'Person/IE010103', code: personCode },
  { id: 'role', name: 'Role/KnowledgeNinja', code: roleCode },
] as const

type TabId = (typeof tabs)[number]['id']

function TrafficLightsIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 42 10" fill="none" {...props}>
      <circle cx="5" cy="5" r="4.5" />
      <circle cx="21" cy="5" r="4.5" />
      <circle cx="37" cy="5" r="4.5" />
    </svg>
  )
}

export function Hero() {
  const freshnessCount = countPagesUpdatedThisMonth()
  const [activeTab, setActiveTab] = useState<TabId>('person')
  const roleOpened = useRef(false)
  const activeDocument = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]

  function selectTab(tabId: TabId) {
    setActiveTab(tabId)
    if (tabId !== 'role' || roleOpened.current) return
    roleOpened.current = true
    trackEvent('easter_egg_open', { placement: 'hero-pane' })
  }

  return (
    <div className="relative isolate overflow-hidden bg-slate-900">
      <div className="py-16 sm:px-2 lg:relative lg:px-0 lg:py-20">
        <div className="mx-auto grid max-w-2xl grid-cols-1 items-center gap-x-8 gap-y-10 lg:gap-y-16 px-4 lg:max-w-8xl lg:grid-cols-2 lg:px-8 xl:gap-x-16 xl:px-12">
          <div className="relative z-10 md:text-center lg:text-left">
            <div
              aria-hidden="true"
              className="absolute right-full bottom-full -mr-72 -mb-56 hidden h-[530px] w-[530px] lg:block bg-cover bg-center opacity-50"
              style={{ backgroundImage: blurCyan }}
            />
            <div className="relative">
              <h1 className="inline bg-linear-to-r from-indigo-200 via-sky-400 to-indigo-200 bg-clip-text font-display text-4xl tracking-tight sm:text-5xl text-transparent">
                Knowledge Graph Database with Version Control
              </h1>
              <p className="mt-3 text-xl tracking-tight sm:text-2xl text-slate-400">
                TerminusDB is the open-source knowledge graph database with{' '}
                <TrackedLink
                  id="link-home-hero-version-control"
                  href="/docs/knowledge-graph-database-version-control/"
                  className="text-slate-300 underline decoration-sky-400/50 underline-offset-4 hover:text-sky-300 hover:decoration-sky-300"
                >
                  git-like version control
                </TrackedLink>{' '}
                for graphs and vectors. Branch, merge,
                diff and hybrid search any commit.
              </p>
              <div className="mt-8 flex gap-4 md:justify-center lg:justify-start">
                <Button
                  id="btn-home-hero-get-started"
                  href="#quickstart"
                  variant="primary-inverted"
                  size="lg"
                  >
                  Get started
                </Button>
                <TrackedLink
                  id="btn-home-hero-talk-to-us"
                  href="/contact/?from=hero&intent=enterprise"
                  event="contact_cta"
                  eventProps={{ placement: 'hero', intent: 'enterprise' }}
                  className={buttonClass('outline-on-dark', 'lg', 'inline-flex items-center')}
                >
                  Talk to us
                </TrackedLink>
              </div>
              <p className="mt-4 text-sm text-slate-400">
                Open source, Apache-2.0. Free to run locally or self-host.
              </p>
              <FreshnessIndicator
                count={freshnessCount}
                href="/docs/whats-new/"
              />
            </div>
          </div>
          <div className="relative lg:static xl:pl-10">
            <div className="absolute inset-x-[-50vw] hidden lg:block -top-32 -bottom-48 [mask-image:linear-gradient(transparent,white,white)] lg:-top-32 lg:right-0 lg:-bottom-32 lg:left-[calc(50%+14rem)] lg:[mask-image:none] dark:[mask-image:linear-gradient(transparent,white,transparent)] lg:dark:[mask-image:linear-gradient(white,white,transparent)]">
              <HeroBackground className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 lg:left-0 lg:translate-x-0 lg:translate-y-[-60%]" />
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -top-64 -right-64 hidden h-[530px] w-[530px] lg:block bg-cover bg-center"
                style={{ backgroundImage: blurCyan }}
              />
              <div
                aria-hidden="true"
                className="absolute -right-44 -bottom-40 hidden h-[567px] w-[567px] lg:block bg-cover bg-center"
                style={{ backgroundImage: blurIndigo }}
              />
              <div className="absolute inset-0 rounded-2xl bg-linear-to-tr from-sky-300 via-sky-300/70 to-blue-300 opacity-10 blur-lg" />
              <div className="absolute inset-0 rounded-2xl bg-linear-to-tr from-sky-300 via-sky-300/70 to-blue-300 opacity-10" />
              <div className="relative rounded-2xl bg-[#0A101F]/80 ring-1 ring-white/10 backdrop-blur-sm">
                <div className="absolute -top-px right-11 left-20 h-px bg-linear-to-r from-sky-300/0 via-sky-300/70 to-sky-300/0" />
                <div className="absolute right-20 -bottom-px left-11 h-px bg-linear-to-r from-blue-400/0 via-blue-400 to-blue-400/0" />
                <div className="pt-6 pb-4 pl-4">
                  <TrafficLightsIcon className="h-2.5 w-auto stroke-slate-500/30" />
                  <div className="mt-4 flex space-x-2 text-xs">
                    {tabs.map((tab) => {
                      const isActive = tab.id === activeTab
                      return (
                        <button
                          key={tab.name}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => selectTab(tab.id)}
                          className={clsx(
                            'flex h-6 cursor-text rounded-full select-text',
                            isActive
                              ? 'bg-linear-to-r from-sky-400/30 via-sky-400 to-sky-400/30 p-px font-medium text-sky-300'
                              : 'text-slate-500',
                          )}
                        >
                          <span
                            className={clsx(
                              'flex items-center rounded-full px-2.5',
                              isActive && 'bg-slate-800',
                            )}
                          >
                            {tab.name}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-6 flex items-start px-1 text-xs">
                    <div
                      aria-hidden="true"
                      className="border-r border-slate-300/5 pr-4 font-mono text-slate-600 select-none"
                    >
                      {Array.from({
                        length: activeDocument.code.split('\n').length,
                      }).map((_, index) => (
                        <Fragment key={index}>
                          {(index + 1).toString().padStart(2, '0')}
                          <br />
                        </Fragment>
                      ))}
                    </div>
                    <Highlight
                      code={activeDocument.code}
                      language={codeLanguage}
                      theme={{ plain: {}, styles: [] }}
                    >
                      {({
                        className,
                        style,
                        tokens,
                        getLineProps,
                        getTokenProps,
                      }) => (
                        <pre
                          className={clsx(
                            className,
                            'flex overflow-x-auto pb-2',
                          )}
                          style={style}
                        >
                          <code className="px-4">
                            {tokens.map((line, lineIndex) => (
                              <div key={lineIndex} {...getLineProps({ line })}>
                                {line.map((token, tokenIndex) => (
                                  <span
                                    key={tokenIndex}
                                    {...getTokenProps({ token })}
                                  />
                                ))}
                              </div>
                            ))}
                          </code>
                        </pre>
                      )}
                    </Highlight>
                  </div>
                  {activeTab === 'role' && (
                    <p className="mt-2 border-t border-slate-300/5 pt-3 pr-4 pl-1 text-xs leading-4 text-slate-400">
                      Want your data in a graph? Switch to TerminusDB today.{' '}
                      <TrackedLink
                        href="/contact/?from=easter-egg"
                        event="contact_cta"
                        eventProps={{
                          placement: 'easter-egg',
                          intent: 'enterprise',
                        }}
                        className="font-medium text-sky-300 underline underline-offset-2 hover:text-sky-200"
                      >
                        Talk&nbsp;to&nbsp;us&nbsp;→
                      </TrackedLink>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

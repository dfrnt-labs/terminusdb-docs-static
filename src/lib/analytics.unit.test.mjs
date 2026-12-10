/**
 * Unit tests for analytics event delivery.
 *
 * Run:
 *   node --test src/lib/analytics.unit.test.mjs
 */

import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'

import { eventForHref, trackEvent } from './analytics.ts'

afterEach(() => {
  delete globalThis.window
})

describe('eventForHref', () => {
  it('maps TerminusDB GitHub links to github_click', () => {
    assert.equal(
      eventForHref('https://github.com/terminusdb/terminusdb'),
      'github_click',
    )
  })
})

describe('trackEvent', () => {
  it('queues Plausible events when the loader has not initialized yet', () => {
    globalThis.window = {}

    trackEvent('docs_client_error', { page: '/docs/get-started/' })

    assert.equal(typeof window.plausible, 'function')
    assert.deepEqual(window.plausible.q, [
      ['docs_client_error', { props: { page: '/docs/get-started/' } }],
    ])
  })

  it('uses an existing Plausible function without replacing it', () => {
    const calls = []
    const plausible = (...args) => calls.push(args)
    globalThis.window = { plausible }

    trackEvent('docs_client_error', { page: '/docs/get-started/' })

    assert.equal(window.plausible, plausible)
    assert.deepEqual(calls, [
      ['docs_client_error', { props: { page: '/docs/get-started/' } }],
    ])
  })
})

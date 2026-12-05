/**
 * Unit tests for stale-chunk detection and reload-once behavior.
 *
 * Run:
 *   node --test src/lib/chunk-error.unit.test.mjs
 */

import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'

import { isChunkLoadError, reloadOnceForChunkError } from './chunk-error.ts'

afterEach(() => {
  delete globalThis.window
})

describe('isChunkLoadError', () => {
  it('matches chunk error names and browser-specific messages', () => {
    assert.equal(isChunkLoadError({ name: 'ChunkLoadError' }), true)
    assert.equal(isChunkLoadError(new Error('Loading chunk 123 failed')), true)
    assert.equal(
      isChunkLoadError(new Error('Loading CSS chunk 456 failed')),
      true,
    )
    assert.equal(
      isChunkLoadError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://x/_next/static/a.js',
        ),
      ),
      true,
    )
    assert.equal(
      isChunkLoadError(
        new TypeError('error loading dynamically imported module'),
      ),
      true,
    )
    assert.equal(isChunkLoadError('Importing a module script failed'), true)
  })

  it('does not match ordinary application errors', () => {
    assert.equal(
      isChunkLoadError(new Error('Cannot read properties of undefined')),
      false,
    )
    assert.equal(isChunkLoadError(new Error('boom')), false)
    assert.equal(isChunkLoadError(null), false)
  })
})

function mockWindow(pathname = '/docs/get-started/', search = '') {
  const store = new Map()
  let reloads = 0
  globalThis.window = {
    location: {
      pathname,
      search,
      reload() {
        reloads += 1
      },
    },
    sessionStorage: {
      getItem(key) {
        return store.has(key) ? store.get(key) : null
      },
      setItem(key, value) {
        store.set(key, value)
      },
    },
  }
  return {
    get reloads() {
      return reloads
    },
  }
}

describe('reloadOnceForChunkError', () => {
  it('reloads once for the same URL and again for a different URL', () => {
    const first = mockWindow()
    const chunkError = new Error('Loading chunk 123 failed')

    assert.equal(reloadOnceForChunkError(chunkError), true)
    assert.equal(reloadOnceForChunkError(chunkError), false)
    assert.equal(first.reloads, 1)

    const second = mockWindow('/docs/get-started/', '?view=full')
    assert.equal(reloadOnceForChunkError(chunkError), true)
    assert.equal(second.reloads, 1)
  })

  it('does not reload ordinary errors', () => {
    const mock = mockWindow()
    assert.equal(reloadOnceForChunkError(new Error('boom')), false)
    assert.equal(mock.reloads, 0)
  })
})

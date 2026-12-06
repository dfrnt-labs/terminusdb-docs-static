import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isDocsZonePath } from './site-zone.ts'

test('classifies docs, blog, and search as docs-zone paths', () => {
  for (const path of ['/docs', '/docs/start-here/', '/blog', '/blog/post/', '/search/']) {
    assert.equal(isDocsZonePath(path), true, path)
  }
})

test('classifies commercial paths as site-zone paths', () => {
  for (const path of ['/', '/pricing/', '/enterprise/', '/product/', '/contact/']) {
    assert.equal(isDocsZonePath(path), false, path)
  }
})

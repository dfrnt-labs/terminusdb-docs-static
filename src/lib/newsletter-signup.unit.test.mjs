/**
 * Run:
 *   node --test src/lib/newsletter-signup.unit.test.mjs
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  NEWSLETTER_SUBSCRIBED,
  cameFromNewsletter,
  shouldShowNewsletterSignup,
} from './newsletter-signup.ts'

describe('cameFromNewsletter', () => {
  it('detects email campaign traffic', () => {
    assert.equal(cameFromNewsletter('?utm_medium=email'), true)
    assert.equal(cameFromNewsletter('?utm_source=zoho&utm_medium=Email'), true)
    assert.equal(cameFromNewsletter('?utm_medium=docs'), false)
    assert.equal(cameFromNewsletter(''), false)
  })
})

describe('shouldShowNewsletterSignup', () => {
  it('shows the form before signup', () => {
    assert.equal(shouldShowNewsletterSignup(null, ''), true)
    assert.equal(shouldShowNewsletterSignup('anything-else', ''), true)
  })

  it('hides the form after signup', () => {
    assert.equal(shouldShowNewsletterSignup(NEWSLETTER_SUBSCRIBED, ''), false)
  })

  it('hides the form for newsletter traffic', () => {
    assert.equal(shouldShowNewsletterSignup(null, '?utm_medium=email'), false)
  })
})

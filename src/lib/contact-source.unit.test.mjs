/**
 * Run:
 *   node --test src/lib/contact-source.unit.test.mjs
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  CONTACT_SOURCES,
  contactIntentForSource,
  normalizeContactSource,
  normalizeContactIntent,
  CONTACT_INTENTS,
} from './contact-source.ts'

describe('normalizeContactSource', () => {
  it('accepts every allowed contact source', () => {
    assert.deepEqual(
      CONTACT_SOURCES.map((source) => normalizeContactSource(source)),
      [...CONTACT_SOURCES],
    )
  })

  it('ignores missing, unknown, and case-mismatched sources', () => {
    assert.equal(normalizeContactSource(null), undefined)
    assert.equal(normalizeContactSource(undefined), undefined)
    assert.equal(normalizeContactSource(''), undefined)
    assert.equal(normalizeContactSource('HEADER'), undefined)
    assert.equal(normalizeContactSource('cloud-top?x=1'), undefined)
    assert.equal(normalizeContactSource('javascript:alert(1)'), undefined)
  })
})

describe('contactIntentForSource', () => {
  it('keeps the default intent without a source', () => {
    assert.equal(
      contactIntentForSource(undefined),
      'terminusdb-contact-us-form',
    )
  })

  it('appends an allowed source to the default intent', () => {
    assert.equal(
      contactIntentForSource('cloud-inline'),
      'terminusdb-contact-us-form:cloud-inline',
    )
  })

  it('keeps the Zoho hidden field within 255 characters', () => {
    const longBase = `terminusdb-contact-us-form-${'x'.repeat(230)}`
    const intent = contactIntentForSource('header', longBase)

    assert.equal(intent.length, 255)
    assert.equal(intent, `${longBase}:header`.slice(0, 255))
  })
})

describe('normalizeContactIntent', () => {
  it('accepts whitelisted commercial intents only', () => {
    for (const intent of CONTACT_INTENTS) assert.equal(normalizeContactIntent(intent), intent)
    assert.equal(normalizeContactIntent('javascript:alert(1)'), undefined)
    assert.equal(normalizeContactIntent('ENTERPRISE'), undefined)
    assert.equal(normalizeContactIntent(''), undefined)
  })
})

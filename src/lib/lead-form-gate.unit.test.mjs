/**
 * Run:
 *   node --test src/lib/lead-form-gate.unit.test.mjs
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  INITIAL_LEAD_GATE,
  leadGateReducer,
  leadGateView,
  leadMagnetName,
  validZohoEmail,
} from './lead-form-gate.ts'

function run(...events) {
  return events.reduce(leadGateReducer, INITIAL_LEAD_GATE)
}

describe('lead form gate', () => {
  it('loads nothing and disables submit at first', () => {
    assert.deepEqual(leadGateView(INITIAL_LEAD_GATE), {
      loadScripts: false,
      captchaVisible: false,
      submitEnabled: false,
    })
  })

  it('asks for the scripts and shows the captcha after the privacy tick', () => {
    const view = leadGateView(run({ type: 'privacy', accepted: true }))
    assert.equal(view.loadScripts, true)
    assert.equal(view.captchaVisible, true)
    assert.equal(view.submitEnabled, false)
  })

  it('ignores a captcha callback before the privacy tick', () => {
    const state = run({ type: 'captcha-verified' })
    assert.equal(leadGateView(state).submitEnabled, false)
  })

  it('enables submit when the captcha is verified', () => {
    const state = run({ type: 'privacy', accepted: true }, { type: 'captcha-verified' })
    assert.equal(leadGateView(state).submitEnabled, true)
  })

  it('disables submit again when the captcha expires', () => {
    const state = run(
      { type: 'privacy', accepted: true },
      { type: 'captcha-verified' },
      { type: 'captcha-expired' },
    )
    assert.equal(leadGateView(state).submitEnabled, false)
  })

  it('hides the captcha and disables submit when privacy is unticked', () => {
    const state = run(
      { type: 'privacy', accepted: true },
      { type: 'captcha-verified' },
      { type: 'privacy', accepted: false },
    )
    const view = leadGateView(state)
    assert.equal(view.captchaVisible, false)
    assert.equal(view.submitEnabled, false)
    // A new tick needs a new captcha.
    const again = leadGateReducer(state, { type: 'privacy', accepted: true })
    assert.equal(leadGateView(again).submitEnabled, false)
  })

  it('disables submit while sending, so it cannot post twice', () => {
    const state = run(
      { type: 'privacy', accepted: true },
      { type: 'captcha-verified' },
      { type: 'submit' },
    )
    assert.equal(state.submitting, true)
    assert.equal(leadGateView(state).submitEnabled, false)
  })

  it('does not go to submitting when submit is not allowed', () => {
    assert.equal(run({ type: 'submit' }).submitting, false)
  })
})

describe('leadMagnetName', () => {
  it('uses the plain name on /contact/', () => {
    assert.equal(leadMagnetName('terminusdb-contact-us-form'), 'terminusdb-contact-us-form')
    assert.equal(leadMagnetName(undefined), 'terminusdb-contact-us-form')
    assert.equal(leadMagnetName(''), 'terminusdb-contact-us-form')
  })

  it('adds the intent on dead-end pages', () => {
    assert.equal(
      leadMagnetName('whitepaper-request'),
      'terminusdb-contact-us-form:whitepaper-request',
    )
  })

  it('does not add the prefix twice', () => {
    assert.equal(
      leadMagnetName('terminusdb-contact-us-form:x'),
      'terminusdb-contact-us-form:x',
    )
  })

  it('adds the click source last', () => {
    assert.equal(leadMagnetName('terminusdb-contact-us-form', 'hero'), 'terminusdb-contact-us-form:hero')
    assert.equal(leadMagnetName('404', 'header'), 'terminusdb-contact-us-form:404:header')
  })

  it('stays within 255 characters', () => {
    assert.equal(leadMagnetName('x'.repeat(400)).length, 255)
  })
})

describe('validZohoEmail', () => {
  it('accepts a normal address', () => {
    assert.equal(validZohoEmail('anna@example.com'), true)
    assert.equal(validZohoEmail('a.b@sub.example.co'), true)
  })

  it('rejects what Zoho rejects', () => {
    for (const value of ['', 'anna', '@example.com', 'anna@example', 'anna@.com', 'anna@example.c']) {
      assert.equal(validZohoEmail(value), false, value)
    }
  })
})

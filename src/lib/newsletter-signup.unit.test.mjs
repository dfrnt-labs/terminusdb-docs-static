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
import {
  parseZohoOptinResponse,
  zohoOptinResponseAccepted,
  zohoOptinResponseSpamRejected,
} from './newsletter-zoho.ts'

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

describe('parseZohoOptinResponse', () => {
  it('parses Zoho’s embedded entity-encoded JSON response', () => {
    const response =
      '<div>##ZCJSONSTART##{&#34;RESPONSETYPE&#34;:&#34;ZC_TYPE_2_JSON&#34;,&#34;spmSubmit&#34;:false,&#34;emailid&#34;:&#34;philippe@hoij.net&#34;,&#34;zsoid&#34;:20097541087}##ZCJSON##</div>'
    const parsed = parseZohoOptinResponse(response)
    assert.equal(parsed.responseType, 'ZC_TYPE_2_JSON')
    assert.equal(parsed.fields.emailid, 'philippe@hoij.net')
    assert.equal(parsed.fields.zsoid, 20097541087)
  })
})

describe('zohoOptinResponseAccepted', () => {
  it('accepts a non-spam response with a Zoho contact id', () => {
    assert.equal(
      zohoOptinResponseAccepted({
        responseType: 'ZC_TYPEJSON',
        spmSubmit: false,
        emailid: 'user@example.com',
        zsoid: 123,
      }),
      true,
    )
  })

  it('rejects spam-flagged, error and incomplete responses', () => {
    assert.equal(
      zohoOptinResponseAccepted({
        responseType: 'ZC_TYPEJSON',
        spmSubmit: true,
        emailid: 'user@example.com',
        zsoid: 123,
      }),
      false,
    )
    assert.equal(zohoOptinResponseAccepted('ZCERRORJSON'), false)
    assert.equal(
      zohoOptinResponseSpamRejected(
        JSON.stringify({
          inlineMessage: 'You are now subscribed!',
          spmSubmit: true,
          responseType: 'ZC_TYPEJSON',
          newOptinResponse: 2,
        }),
      ),
      true,
    )
    assert.equal(
      zohoOptinResponseAccepted({
        responseType: 'ZC_TYPEJSON',
        spmSubmit: false,
        emailid: 'user@example.com',
      }),
      false,
    )
  })
})

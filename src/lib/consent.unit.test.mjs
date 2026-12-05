/**
 * Run:
 *   node --test src/lib/consent.unit.test.mjs
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  CONSENT_CHANGE_EVENT,
  CONSENT_VERSION,
  PAGESENSE_SRC,
  loadPageSense,
  parseConsent,
  setConsent,
} from "./consent.ts"

describe("parseConsent", () => {
  it("accepts a stored choice", () => {
    const at = "2026-10-29T00:00:00.000Z"
    assert.deepEqual(parseConsent(JSON.stringify({ analytics: true, v: CONSENT_VERSION, at })), {
      analytics: true,
      v: CONSENT_VERSION,
      at,
    })
    assert.equal(parseConsent(JSON.stringify({ analytics: false, v: CONSENT_VERSION, at })).analytics, false)
  })

  it("treats missing, corrupt or old values as no choice", () => {
    assert.equal(parseConsent(null), null)
    assert.equal(parseConsent("not json"), null)
    assert.equal(parseConsent("[]"), null)
    assert.equal(parseConsent(JSON.stringify({ analytics: "yes", v: CONSENT_VERSION, at: "x" })), null)
    assert.equal(parseConsent(JSON.stringify({ analytics: true, v: 0, at: "x" })), null)
  })
})

describe("loadPageSense", () => {
  it("installs only the Marketing Automation project and only once", () => {
    const inserted = []
    globalThis.document = {
      createElement: () => ({}),
      head: {
        appendChild: (script) => inserted.push(script),
      },
      getElementById: (id) => inserted.find((script) => script.id === id) ?? null,
    }

    try {
      loadPageSense()
      loadPageSense()

      assert.equal(inserted.length, 1)
      assert.equal(inserted[0].src, PAGESENSE_SRC)
      assert.equal(inserted[0].src.includes("cdd3332c50bb410281516caefcb8a2d7"), true)
    } finally {
      delete globalThis.document
    }
  })
})

describe("setConsent", () => {
  it("stores the choice and emits a consent-change event", () => {
    const stored = {}
    const events = []
    globalThis.window = {
      localStorage: {
        getItem: (key) => stored[key] ?? null,
        setItem: (key, value) => {
          stored[key] = value
        },
      },
      dispatchEvent: (event) => {
        events.push(event)
        return true
      },
    }

    try {
      const consent = setConsent(true)

      assert.equal(consent.analytics, true)
      assert.equal(events.length, 1)
      assert.equal(events[0].type, CONSENT_CHANGE_EVENT)
      assert.equal(events[0].detail.analytics, true)
      assert.equal(parseConsent(stored["tdb-consent"]).analytics, true)
    } finally {
      delete globalThis.window
    }
  })
})

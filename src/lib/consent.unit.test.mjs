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
  SALESIQ_SRC,
  loadConsentScripts,
  loadPageSense,
  loadSalesIq,
  parseConsent,
  setConsent,
  trackConsentEvent,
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

describe("trackConsentEvent", () => {
  it("sends consent decisions as non-interactive Plausible events", () => {
    const calls = []
    globalThis.window = {
      plausible: (...args) => calls.push(args),
    }

    try {
      trackConsentEvent("consent_given")
      trackConsentEvent("consent_declined")

      assert.deepEqual(calls, [
        ["consent_given", { interactive: false }],
        ["consent_declined", { interactive: false }],
      ])
    } finally {
      delete globalThis.window
    }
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

function fakePage() {
  const inserted = []
  const parent = { appendChild: (script) => inserted.push(script) }
  globalThis.document = {
    createElement: () => ({}),
    head: parent,
    body: parent,
    getElementById: (id) => inserted.find((script) => script.id === id) ?? null,
  }
  globalThis.window = {}
  return inserted
}

function cleanPage() {
  delete globalThis.document
  delete globalThis.window
}

describe("loadSalesIq", () => {
  it("uses Zoho's EU snippet and installs it only once", () => {
    const inserted = fakePage()
    try {
      loadSalesIq()
      loadSalesIq()

      assert.equal(inserted.length, 1)
      assert.equal(inserted[0].id, "zsiqscript")
      assert.equal(inserted[0].defer, true)
      assert.equal(inserted[0].src, SALESIQ_SRC)
      assert.match(SALESIQ_SRC, /^https:\/\/salesiq\.zohopublic\.eu\/widget\?wc=siq7ba25c/)
      assert.equal(typeof globalThis.window.$zoho.salesiq.ready, "function")
    } finally {
      cleanPage()
    }
  })

  it("keeps an existing $zoho.salesiq object", () => {
    fakePage()
    try {
      const existing = { ready() {}, visitor: {} }
      globalThis.window.$zoho = { salesiq: existing }
      loadSalesIq()
      assert.equal(globalThis.window.$zoho.salesiq, existing)
    } finally {
      cleanPage()
    }
  })
})

describe("loadConsentScripts", () => {
  it("loads PageSense and SalesIQ once each, however often it runs", () => {
    const inserted = fakePage()
    try {
      loadConsentScripts()
      loadConsentScripts()

      assert.deepEqual(
        inserted.map((script) => script.id).sort(),
        ["pagesense-script", "zsiqscript"],
      )
    } finally {
      cleanPage()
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

/**
 * Unit tests for the A/B assignment script.
 *
 * Run:
 *   node --test src/lib/ab.unit.test.mjs
 */

import assert from "node:assert/strict"
import { describe, it } from "node:test"
import vm from "node:vm"

import { abScript } from "./ab.ts"

const config = {
  "datalog-next-step": {
    page: "/docs/what-is-datalog/",
    weights: { A: 0.5, B: 0.5 },
  },
}

/** Runs the generated script against mocks; returns attributes, CSS and the window global. */
function run(pathname, randomValue, cfg = config) {
  const attrs = {}
  const styles = []
  const sandbox = {
    Math: { random: () => randomValue },
    window: { location: { pathname } },
    document: {
      documentElement: {
        setAttribute: (name, value) => {
          attrs[name] = value
        },
      },
      head: {
        appendChild: (el) => styles.push(el.textContent),
      },
      createElement: () => ({}),
    },
  }
  vm.runInNewContext(abScript(cfg), sandbox)
  return { attrs, styles, variants: sandbox.window.__abVariants, sandbox }
}

const twoPages = {
  "docs-home": { page: "/docs/", weights: { A: 0.5, B: 0.5 } },
  topics: { page: "/docs/topics/", weights: { A: 0.5, B: 0.5 } },
}

describe("abScript", () => {
  it("assigns the weighted variant on the configured page and exposes it", () => {
    const low = run("/docs/what-is-datalog/", 0.1)
    assert.equal(low.attrs["data-ab-datalog-next-step"], "A")
    assert.equal(JSON.stringify(low.variants), '{"datalog-next-step":"A"}')
    assert.equal(low.styles.length, 1)
    assert.match(low.styles[0], /\[data-ab-test="datalog-next-step"\]/)
    assert.match(low.styles[0], /:not\(\[data-ab-variant="A"\]\)/)
    assert.match(low.styles[0], /\{display:none\}$/)

    const high = run("/docs/what-is-datalog/", 0.9)
    assert.equal(high.attrs["data-ab-datalog-next-step"], "B")
    assert.match(high.styles[0], /:not\(\[data-ab-variant="B"\]\)/)
  })

  it("matches the configured page with or without a trailing slash", () => {
    assert.equal(run("/docs/what-is-datalog", 0.1).attrs["data-ab-datalog-next-step"], "A")
  })

  it("does nothing on other pages", () => {
    const other = run("/docs/get-started/", 0.1)
    assert.equal(Object.keys(other.attrs).length, 0)
    assert.equal(other.styles.length, 0)
    assert.equal(JSON.stringify(other.variants), '{}')
  })

  it("normalizes weights that do not sum to 1", () => {
    const skewed = {
      t: { page: "/p/", weights: { A: 1, B: 3 } },
    }
    assert.equal(run("/p/", 0.5, skewed).variants.t, "B")
  })

  it("escapes < so the config cannot close the script tag", () => {
    const nasty = { t: { page: "/docs/x</script>", weights: { A: 1 } } }
    assert.ok(!abScript(nasty).includes("</script>"))
  })
})

describe("abStyle", () => {
  it("hides non-control variants by default and shows only the picked one", async () => {
    const { abStyle } = await import("./ab.ts")
    const css = abStyle({ t: { page: "/x/", weights: { A: 1, B: 1, C: 0 } } })
    assert.ok(css.includes('[data-ab-variant]:not([data-ab-variant="A"]){display:none}'))
    assert.ok(css.includes('html[data-ab-t="B"] [data-ab-test="t"][data-ab-variant="B"]{display:block}'))
    assert.ok(!css.includes('"C"]{display:block}'))
  })
})

describe("currentAbVariant", () => {
  it("returns the picked variant, and falls back to A without one", async () => {
    const { currentAbVariant } = await import("./ab.ts")
    assert.equal(currentAbVariant("t"), "t:A")
    globalThis.window = { __abVariants: { t: "B" } }
    try {
      assert.equal(currentAbVariant("t"), "t:B")
      assert.equal(currentAbVariant("other"), "other:A")
    } finally {
      delete globalThis.window
    }
  })
})

describe("__abAssign (client-side navigation)", () => {
  it("assigns the new page's test after an in-site navigation", () => {
    const r = run("/docs/", 0.9, twoPages)
    assert.equal(JSON.stringify(r.variants), '{"docs-home":"B"}')
    r.sandbox.window.location.pathname = "/docs/topics/"
    const chosen = r.sandbox.window.__abAssign()
    assert.equal(r.attrs["data-ab-topics"], "B")
    assert.equal(JSON.stringify(chosen), '{"topics":"B"}')
    // The pageview for /docs/topics/ must not carry the previous page's test.
    assert.equal(JSON.stringify(r.sandbox.window.__abVariants), '{"topics":"B"}')
    assert.equal(r.styles.length, 2)
    assert.match(r.styles[1], /\[data-ab-test="topics"\]/)
  })

  it("is idempotent on the same path", () => {
    const r = run("/docs/topics/", 0.1, twoPages)
    r.sandbox.window.__abAssign()
    r.sandbox.window.__abAssign()
    assert.equal(r.styles.length, 1)
    assert.equal(JSON.stringify(r.variants), '{"topics":"A"}')
  })

  it("keeps the same variant when the visitor comes back to a page", () => {
    const r = run("/docs/topics/", 0.9, twoPages)
    r.sandbox.Math.random = () => 0.1
    r.sandbox.window.location.pathname = "/docs/"
    r.sandbox.window.__abAssign()
    r.sandbox.window.location.pathname = "/docs/topics"
    r.sandbox.window.__abAssign()
    assert.equal(r.sandbox.window.__abVariants.topics, "B")
    assert.equal(r.attrs["data-ab-docs-home"], "A")
    assert.equal(r.styles.length, 2)
  })

  it("clears variants on a page without a test", () => {
    const r = run("/docs/", 0.1, twoPages)
    r.sandbox.window.location.pathname = "/docs/get-started/"
    r.sandbox.window.__abAssign()
    assert.equal(JSON.stringify(r.sandbox.window.__abVariants), "{}")
  })
})

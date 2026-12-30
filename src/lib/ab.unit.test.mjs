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
  return { attrs, styles, variants: sandbox.window.__abVariants }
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

/**
 * Run:
 *   node --test src/lib/navigation.unit.test.mjs
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { flattenNavigationLinks, navigation } from "./navigation.ts"

describe("flattenNavigationLinks", () => {
  it("flattens nested links in taxonomy order", () => {
    assert.deepEqual(
      flattenNavigationLinks([
        {
          title: "Parent",
          href: "/parent",
          links: [{ title: "Child", href: "/child" }],
        },
        {
          title: "Group",
          links: [{ title: "Other", href: "/other" }],
        },
      ]).map((link) => link.href),
      ["/parent", "/child", "/other"],
    )
  })

  it("places what-is-datalog between its taxonomy neighbours", () => {
    const links = navigation.flatMap((section) => flattenNavigationLinks(section.links))
    const index = links.findIndex((link) => link.href === "/docs/what-is-datalog")

    assert.equal(links[index - 1].href, "/docs/woql-architecture")
    assert.equal(links[index + 1].href, "/docs/what-is-unification")
  })
})

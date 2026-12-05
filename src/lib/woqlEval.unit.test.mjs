/**
 * Unit tests for the WOQL playground evaluator.
 *
 * Run:
 *   node --test src/lib/woqlEval.unit.test.mjs
 */

import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { evalWoqlCode } from "./woqlEval.ts"

describe("evalWoqlCode", () => {
  it("evaluates a recursive path query", () => {
    const query = evalWoqlCode(`let v = Vars("Person", "Ancestor", "Name")
and(
  triple(v.Person, "name", literal("Ada", "xsd:string")),
  path(v.Person, "(mother|father)+", v.Ancestor),
  triple(v.Ancestor, "name", v.Name)
)`)

    assert.equal(query["@type"], "And")
    const path = query.and.find((part) => part["@type"] === "Path")
    assert.equal(path.subject.variable, "Person")
    assert.equal(path.pattern["@type"], "PathPlus")
    assert.equal(path.object.variable, "Ancestor")
  })
})

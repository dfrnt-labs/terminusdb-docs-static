/**
 * Run:
 *   node --test src/lib/lead-pending.unit.test.mjs
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  LEAD_PENDING_KEY,
  consumeLeadPending,
  parseLeadPending,
} from './lead-pending.ts'

function memoryStorage(initial = {}) {
  const values = { ...initial }
  return {
    values,
    getItem: (key) => values[key] ?? null,
    removeItem: (key) => {
      delete values[key]
    },
  }
}

const pending = {
  intent: 'terminusdb-contact-us-form',
  category: 'TerminusDB Contact Us Lead',
  ts: 1760000000000,
}

describe('consumeLeadPending', () => {
  it('returns a real pending submit once and removes it', () => {
    const storage = memoryStorage({
      [LEAD_PENDING_KEY]: JSON.stringify(pending),
    })

    assert.deepEqual(consumeLeadPending(storage), pending)
    assert.equal(storage.values[LEAD_PENDING_KEY], undefined)
    assert.equal(consumeLeadPending(storage), null)
  })

  it('keeps the contact source for the conversion event', () => {
    const storage = memoryStorage({
      [LEAD_PENDING_KEY]: JSON.stringify({ ...pending, from: 'cloud-top' }),
    })

    assert.equal(consumeLeadPending(storage)?.from, 'cloud-top')
  })

  it('returns null when there is no pending submit', () => {
    assert.equal(consumeLeadPending(memoryStorage()), null)
  })

  it('removes corrupt values without firing', () => {
    const storage = memoryStorage({ [LEAD_PENDING_KEY]: 'not json' })

    assert.equal(consumeLeadPending(storage), null)
    assert.equal(storage.values[LEAD_PENDING_KEY], undefined)
  })
})

describe('parseLeadPending', () => {
  it('rejects wrong shapes', () => {
    assert.equal(parseLeadPending(null), null)
    assert.equal(parseLeadPending('[]'), null)
    assert.equal(parseLeadPending(JSON.stringify({ ...pending, intent: '' })), null)
    assert.equal(parseLeadPending(JSON.stringify({ ...pending, ts: 'now' })), null)
  })
})

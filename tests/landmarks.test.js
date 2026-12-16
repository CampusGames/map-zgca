import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import test from 'node:test'
import { placeFov } from '../src/maps/zgca/landmarks.js'

const path = new URL('../src/maps/zgca/', import.meta.url)
const map = JSON.parse(readFileSync(new URL('map.json', path), 'utf8'))

test('walk-in views face their subject and retain a preview image', () => {
  for (const p of map.places) {
    assert.ok(existsSync(new URL(p.id + '.webp', path)), p.name)
    const wide = placeFov(p, 1.75)
    if (wide === undefined) continue
    const portrait = placeFov(p, 0.5)
    assert.ok(24 <= wide && wide <= portrait && portrait <= 121, p.name)
    const [x, z, yaw, level] = p.walk
    assert.ok(Number.isFinite(level), p.name)
    assert.ok(Math.abs(yaw - Math.atan2(p.target[0] - x, z - p.target[2])) < 0.0001, p.name)
    assert.ok(Math.abs(p.walkPitch + p.orbit[1]) < 0.0001, p.name)
  }
  assert.equal(placeFov({ id: 'c2-hall' }, 1), undefined)
  assert.equal(placeFov({ id: 'gate' }, 1.6), 68)
  assert.equal(placeFov({ id: 'd5hall' }, 1.6), 77)
})

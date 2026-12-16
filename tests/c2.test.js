import { install } from '../src/maps/zgca/model/interior.js'
import { world, A, B, height } from '../src/maps/zgca/model/c2/build.js'
import { ground, hit } from '../src/maps/zgca/model/src/walking.js'
import { north } from '../src/maps/zgca/model/src/north.js'
import assert from 'node:assert/strict'
globalThis.document = {
  createElement: () => ({
    getContext: () => new Proxy({}, { get: (o, name) => () => ({ addColorStop() {} }) }),
  }),
}
const terrain = {
  walk(x, z, h) {
    const y = ground(x, z, h)
    return hit(x, z, y + 1.69) ? null : y
  },
}
north()
install(terrain)
let count = 0,
  failures = 0
function test(name, n, frame, pts, target = n) {
  let h = height(n)
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1],
      [c, d] = pts[i],
      k = Math.ceil(Math.hypot(c - a, d - b) * 20)
    for (let j = 0; j < k; j++) {
      const u = a + ((c - a) * j) / k,
        v = b + ((d - b) * j) / k
      const [x, z] = world(frame, u, v),
        y = ground(x, z, h)
      if (hit(x, z, y + 1.69) || Math.abs(y - h) > 0.66) {
        console.log('FAIL', name, n, i, { u, v, x, z, y, h })
        failures++
        return
      }
      h = y
      count++
    }
  }
  assert.ok(Math.abs(h - height(target)) < 0.02)
}
const tests = [
  [A, 33.06, 36.15, 0, false],
  [A, 9.63, 11.5, -Math.PI / 2, true],
  [A, 47.15, 9.72, 0, true],
  [B, 35.73, -11.47, Math.PI / 2, true],
  [B, 8.86, -22.17, Math.PI / 2, false],
]
for (const [id, [f, x, z, a, front]] of tests.entries()) {
  const frame = [...world(f, x, z), f[2] + a],
    u = front ? 31.4 : 33.06,
    v = front ? 35.07 : 36.15
  const q = front
    ? [
        [31.4, 34.04],
        [31.4, 36.11],
      ]
    : [[34.08, 36.11]]
  const line = [
    ...q,
    [30.57, 36.11],
    [30.57, 41.55],
    [32.23, 41.55],
    [32.23, 36.11],
    ...q.toReversed(),
  ].map(([x, z]) => [x - u, z - v])
  for (let n = f === B ? 2 : 1; n < 6; n++) {
    test('up #' + id, n, frame, line, n + 1)
    test('down #' + id, n + 1, frame, line.toReversed(), n)
  }
}
console.log({ count, failures })
import { navigate } from '../src/core/camera.js'
import { thresholds } from '../src/maps/zgca/model/c2/rooms.js'
import { entrance } from '../src/maps/zgca/model/c2/doors.js'
import { gateRows, liftCenters } from '../src/maps/zgca/model/c2/layout.js'
import { local } from '../src/maps/zgca/model/c2/build.js'
const control = navigate(
  { bounds: { size: 900, x: 0, z: 0 }, home: { orbit: [0, 0.8, 20], target: [0, 0, 0] } },
  terrain,
)
const p = control.pose
function stand(n, f, u, v, ang = 0) {
  const [x, z] = world(f, u, v)
  control.restorePose({ mode: 'walk', x, z, y: height(n) + 1.68, yaw: f[2] + ang, pitch: 0 })
}
function tick(count = 11) {
  for (let i = 0; i < count; i++) terrain.tick(0.1, control)
}
function walk(d) {
  for (let i = 0; i < Math.abs(d) * 10; i++) control.move(Math.sign(d), 0, 0, false, 0.1 / 3.9)
}
const act = () => terrain.action(p)
const approx = (v, y, delta = 0.02) => assert.ok(Math.abs(v - y) < delta, v + ' != ' + y)
function checkDoor(n, f, d, label) {
  stand(n, f, 0, 1.54)
  assert.equal(act()?.label, '打开' + label)
  assert.equal(terrain.walk(...world(f, 0, 0), height(n)), null)
  act().run()
  tick()
  assert.ok(Number.isFinite(terrain.walk(...world(f, 0, 0), height(n))))
  walk(1.5)
  assert.equal(act()?.run, undefined)
  walk(1.6)
  approx(local(f, p.x, p.z)[1], -1.56)
  p.yaw += Math.PI
  assert.equal(act()?.label, '关闭' + label)
  act().run()
  tick()
  assert.equal(terrain.walk(...world(f, 0, 0), height(n)), null)
  if (d > 3) {
    const steps = Math.floor((d - 2.5) * 10)
    walk(-steps / 10)
    approx(local(f, p.x, p.z)[1], -1.56 - steps / 10, 0.12)
    walk(steps / 10)
  }
  assert.equal(act()?.label, '打开' + label)
  act().run()
  tick()
  walk(3.1)
  approx(local(f, p.x, p.z)[1], 1.54, 0.12)
  p.yaw -= Math.PI
  assert.equal(act()?.label, '关闭' + label)
  act().run()
  tick()
}
for (let n = 2; n <= 6; n++) {
  for (const [i, { frame, depth }] of thresholds.entries()) {
    try {
      checkDoor(n, frame, depth, '宿舍门')
    } catch (e) {
      if (n === 2)
        console.log(
          'FAIL DOOR',
          n,
          i,
          local(A, ...frame),
          local(B, ...frame),
          e.message,
          local(frame, p.x, p.z),
        )
      failures++
    }
  }
}
console.log('rooms tested', thresholds.length * 5, 'failures', failures)
checkDoor(1, entrance, 0, '玻璃正门')
for (const [n, [x, z, w]] of Object.entries(gateRows))
  for (const s of [-1, 1]) {
    checkDoor(+n, [...world(A, x, z + (s * w) / 2), A[2] + Math.PI / 2], 0, '闸机门')
  }
for (const x of liftCenters) {
  for (const [n, target] of [
    [3, 6],
    [6, 1],
    [1, 2],
    [2, 4],
    [4, 5],
    [5, 3],
  ]) {
    stand(n, A, x, 16.24)
    assert.ok(!act().choices)
    if (act().run) act().run()
    tick(65)
    approx(p.y, height(n) + 1.68)
    assert.ok(!act().choices)
    assert.match(act().label, /请走进轿厢/)
    walk(1.6)
    assert.ok(!act().choices)
    tick(100)
    walk(0.8)
    assert.ok(act().choices)
    act()
      .choices.find((c) => c.name === '关门')
      .run()
    tick()
    assert.equal(terrain.walk(...world(A, x, 14.6), height(n)), null)
    act()
      .choices.find((c) => c.name === '开门')
      .run()
    tick()
    approx(terrain.walk(...world(A, x, 14.6), height(n)), height(n))
    const orig = { ...p }
    act()
      .choices.find((c) => c.name === target + ' 层')
      .run()
    tick(14)
    assert.equal(terrain.walk(...world(A, x, 14.6), control.floor), null)
    assert.ok((p.y - orig.y) * (target - n) > 0)
    assert.ok(!act()?.choices)
    control.startJump()
    for (let i = 0; i < 82; i++) {
      tick(1)
      control.stepJump(0.1)
    }
    approx(p.y, height(target) + 1.68)
    assert.equal(p.yaw, orig.yaw)
    assert.equal(p.x, orig.x)
    assert.equal(p.z, orig.z)
    walk(-2.4)
    approx(local(A, p.x, p.z)[1], 16.24)
    assert.ok(!act().choices)
  }
}
console.log('18 trips passed, all gates and entrance passed')
process.exitCode = failures ? 1 : 0

// Flood-fill from the lift side of the corridor. Verify continuity through
// angled junctions and the sixth-floor gate before testing individual rooms.
function reachable(n) {
  const h = height(n)
  const [startX, startZ] = world(A, 13.03, 16.23)
  const grid = new Set(),
    queue = [[0, 0]]
  const step = 0.16,
    key = (u, v) => u * 4096 + v
  const seen = new Set()
  for (let i = 0; i < queue.length; i++) {
    const [u, v] = queue[i]
    if (seen.has(key(u, v))) continue
    seen.add(key(u, v))
    const x = startX + step * u,
      z = startZ + step * v
    const level = terrain.walk(x, z, h)
    if (level === null || Math.abs(level - h) > 0.1) continue
    grid.add(key(u, v))
    for (const [a, b] of [
      [u - 1, v],
      [u + 1, v],
      [u, v - 1],
      [u, v + 1],
    ])
      if (!seen.has(key(a, b))) queue.push([a, b])
  }
  for (const [id, { frame }] of thresholds.entries()) {
    const [x, z] = world(frame, 0, 1.04)
    const u = Math.round((x - startX) / step),
      v = Math.round((z - startZ) / step)
    assert.ok(grid.has(key(u, v)), 'Unreachable corridor at door ' + id + ' on floor ' + n)
    const [a, b] = world(frame, 0, -2.82)
    assert.ok(
      !grid.has(key(Math.round((a - startX) / step), Math.round((b - startZ) / step))),
      'Closed door bypass ' + id,
    )
  }
  console.log('Connected floor', n, thresholds.length, 'closed rooms', grid.size, 'walkable points')
}
for (let n = 2; n <= 6; n++) {
  if (n === 6) {
    stand(n, A, 11, 16.57, -Math.PI / 2)
    assert.equal(act().label, '打开闸机门')
    act().run()
    tick()
  }
  reachable(n)
}

assert.equal(failures, 0)

const test = require("node:test");
const assert = require("node:assert/strict");
global.window = global;
require("../physics.js");
const { horizons, integrate } = global.BlackHolePhysics;

test("Schwarzschild horizon is 2M", () => {
  const h = horizons("schwarzschild", 0, 0);
  assert.equal(h.exists, true);
  assert.equal(h.outer, 2);
  assert.equal(h.inner, 0);
});

test("Kerr horizon follows 1 + sqrt(1 - a^2)", () => {
  const h = horizons("kerr", 0.6, 0);
  assert.ok(Math.abs(h.outer - 1.8) < 1e-12);
});

test("Reissner-Nordstrom horizon follows 1 + sqrt(1 - Q^2)", () => {
  const h = horizons("rn", 0, 0.8);
  assert.ok(Math.abs(h.outer - 1.6) < 1e-12);
});

test("Kerr-Newman extremal boundary is represented", () => {
  const h = horizons("kn", 0.6, 0.8);
  assert.equal(h.exists, true);
  assert.equal(h.extremal, true);
  assert.ok(Math.abs(h.outer - 1) < 1e-12);
});

test("over-extremal parameters have no event horizon", () => {
  assert.equal(horizons("kn", 0.8, 0.8).exists, false);
});

test("RK4 integrates an inward Schwarzschild timelike geodesic", () => {
  const r = integrate({ kind: "schwarzschild", L: 3, r0: 12, steps: 5000 });
  assert.equal(r.ok, true);
  assert.ok(r.steps > 10);
  assert.ok(r.finalRadius < 2.1);
  assert.ok(r.finalRadius > 1.9);
});

test("all four metric families accept the shared capture experiment", () => {
  for (const kind of ["schwarzschild", "kerr", "rn", "kn"]) {
    const r = integrate({ kind, a: 0.5, q: 0.3, L: 3, r0: 12 });
    assert.equal(r.ok, true, kind + ": " + r.error);
    assert.ok(r.points.length > 10);
  }
});

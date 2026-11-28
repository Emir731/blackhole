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


test("photon radial infall uses a null geodesic", () => {
  const result = integrate({ kind: "schwarzschild", L: 0, r0: 12, photon: true });
  assert.equal(result.ok, true);
  assert.equal(result.photon, true);
  assert.ok(result.finalRadius > 2);
  assert.ok(result.finalRadius < 2.1);
});

test("initial data at or inside the outer horizon are rejected", () => {
  const result = integrate({ kind: "schwarzschild", L: 0, r0: 2 });
  assert.equal(result.ok, false);
  assert.match(result.error, /outside the outer event horizon/);
});

test("invalid integration controls are rejected", () => {
  assert.equal(integrate({ r0: 12, steps: 0 }).ok, false);
  assert.equal(integrate({ r0: 12, stepSize: -0.1 }).ok, false);
});

test("trajectory samples expose affine-parameter coordinates", () => {
  const result = integrate({ kind: "schwarzschild", L: 0, r0: 12, steps: 300 });
  assert.equal(result.ok, true);
  assert.ok(result.steps >= result.samples);
  assert.ok(Number.isFinite(result.points[0].lambda));
  assert.ok(Number.isFinite(result.points[0].phi));
  assert.ok(Number.isFinite(result.points[0].x));
  assert.ok(Number.isFinite(result.points[0].z));
});

test("all supported metrics preserve valid horizon domains in the comparison", () => {
  const cases = [
    ["schwarzschild", 0, 0],
    ["kerr", 0.5, 0],
    ["rn", 0, 0.3],
    ["kn", 0.5, 0.3]
  ];
  for (const [kind, a, q] of cases) {
    const result = integrate({ kind, a, q, L: 0, r0: 12 });
    assert.equal(result.ok, true, kind + ": " + result.error);
    assert.ok(result.horizons.outer > 0);
    assert.ok(result.finalRadius > result.horizons.outer);
  }
});

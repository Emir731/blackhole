const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");

test("all application element lookups resolve to unique HTML IDs", () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  const unique = new Set(ids);
  assert.equal(unique.size, ids.length, "HTML contains duplicate IDs");
  const lookups = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map(match => match[1]);
  const missing = [...new Set(lookups)].filter(id => !unique.has(id));
  assert.deepEqual(missing, [], "Missing application elements: " + missing.join(", "));
});

test("3D library loads before the application and a WebGL fallback is present", () => {
  const three = html.indexOf("three@0.160.0/build/three.min.js");
  const physics = html.indexOf('src="physics.js"');
  const application = html.indexOf('src="app.js"');
  assert.ok(three >= 0 && physics > three && application > physics);
  assert.match(app, /3D initialization failed|3D renderer unavailable/);
});

test("interactive experiment controls and export actions are present", () => {
  for (const id of ["orbit-3d", "scene-play", "scene-reset", "export-csv", "export-json", "compare-button"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  for (const preset of ["radial", "flyby", "photon"]) {
    assert.match(html, new RegExp('data-preset="' + preset + '"'));
  }
  assert.match(app, /application\/json/);
  assert.match(app, /text\/csv/);
});

test("navigation fragments resolve to existing sections", () => {
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  const fragments = [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  const missing = [...new Set(fragments)].filter(id => !ids.has(id));
  assert.deepEqual(missing, [], "Missing navigation targets: " + missing.join(", "));
});

test("mobile, focus, and reduced-motion presentation rules exist", () => {
  assert.match(styles, /@media\(max-width:700px\)/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /prefers-reduced-motion/);
});

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "../Coverage.js"), "utf8").replace(/^\.pragma library\s*/, ""), context);
const { isCovered } = context;
const left = { x: -1000, y: -100, width: 1000, height: 800 };
const right = { x: 0, y: 0, width: 1000, height: 800 };

function client(x, y, width, height) {
  return { workspace: { active: true }, lastIpcObject: { at: [x, y], size: [width, height] } };
}

// Clip windows to each output, including negative origins.
const spanning = client(-900, -100, 1100, 900);
assert.equal(isCovered(left, [spanning]), true);
assert.equal(isCovered(right, [spanning]), false);
assert.equal(isCovered(right, [client(0, 0, 799, 800)]), false);
assert.equal(isCovered(right, [client(0, 0, 800, 800)]), true);

// Multiple tiled windows can cover the desktop; stacking them must not.
const tile = client(10, 40, 480, 750);
assert.equal(isCovered(right, [tile, client(510, 40, 480, 360), client(510, 420, 480, 370)]), true);
assert.equal(isCovered(right, [tile, client(100, 100, 480, 690)]), false);

const full = client(0, 0, 1000, 800);
full.workspace.active = false;
assert.equal(isCovered(right, [full]), false);
full.lastIpcObject.pinned = true;
assert.equal(isCovered(right, [full]), true);
full.wayland = { minimized: true };
assert.equal(isCovered(right, [full]), false);
assert.equal(isCovered(right, [{}, { lastIpcObject: { ...full.lastIpcObject, hidden: true } }]), false);

import { test } from "node:test";
import assert from "node:assert/strict";
import { fitView, zoomAt, MAX_SCALE, MIN_SCALE } from "./viewport.ts";

test("fitView centres the image inside the box", () => {
  const view = fitView(
    { width: 2000, height: 1000 },
    { width: 1000, height: 1000 },
    1
  );
  assert.deepEqual(view, { scale: 0.5, x: 0, y: 250 });
});

test("zoomAt keeps the point under the cursor fixed", () => {
  const view = { scale: 1, x: 100, y: 50 };
  const point = { x: 400, y: 300 };
  const zoomed = zoomAt(view, 2, point);
  // The image pixel under `point` before and after zooming must be the same.
  const before = {
    x: (point.x - view.x) / view.scale,
    y: (point.y - view.y) / view.scale,
  };
  const after = {
    x: (point.x - zoomed.x) / zoomed.scale,
    y: (point.y - zoomed.y) / zoomed.scale,
  };
  assert.deepEqual(after, before);
  assert.equal(zoomed.scale, 2);
});

test("zoomAt clamps the scale", () => {
  const p = { x: 0, y: 0 };
  assert.equal(zoomAt({ scale: 4, x: 0, y: 0 }, 10, p).scale, MAX_SCALE);
  assert.equal(zoomAt({ scale: 0.2, x: 0, y: 0 }, 0.1, p).scale, MIN_SCALE);
});

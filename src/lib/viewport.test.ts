import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fitView,
  imageToScreen,
  isOnImage,
  screenToImage,
  zoomAt,
  MAX_SCALE,
  MIN_SCALE,
} from "./viewport.ts";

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

const image = { width: 2000, height: 1000 };

test("imageToScreen and screenToImage are inverses at any zoom and pan", () => {
  const point = { x: 0.25, y: 0.8 };
  for (const view of [
    { scale: 1, x: 0, y: 0 },
    { scale: 0.37, x: -120, y: 45 },
    { scale: 4.2, x: -3000, y: -900 },
  ]) {
    const back = screenToImage(imageToScreen(point, view, image), view, image);
    assert.ok(
      Math.abs(back.x - point.x) < 1e-9 && Math.abs(back.y - point.y) < 1e-9
    );
  }
});

test("a pin follows its image spot through zoom and pan", () => {
  const close = (p: { x: number; y: number }, q: { x: number; y: number }) =>
    assert.ok(Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9);
  const view = { scale: 0.5, x: 100, y: 50 };
  const center = { x: 640, y: 480 };
  const pin = screenToImage(center, view, image); // the user clicked the zoom centre

  // Zooming around the centre leaves that spot, and so the pin, where it was.
  const zoomed = zoomAt(view, 2, center);
  close(imageToScreen(pin, zoomed, image), center);

  // Panning moves the pin by exactly the drag distance.
  const panned = { ...zoomed, x: zoomed.x + 30, y: zoomed.y - 70 };
  close(imageToScreen(pin, panned, image), { x: 670, y: 410 });
});

test("isOnImage accepts 0..1 and rejects anything else", () => {
  assert.equal(isOnImage({ x: 0, y: 1 }), true);
  assert.equal(isOnImage({ x: 0.5, y: 0.5 }), true);
  assert.equal(isOnImage({ x: -0.01, y: 0.5 }), false);
  assert.equal(isOnImage({ x: 0.5, y: 1.2 }), false);
  assert.equal(isOnImage({ x: NaN, y: 0.5 }), false);
  // Metadata comes from the room, so it may not be a number at all.
  assert.equal(isOnImage({ x: "0.5" as unknown as number, y: 0.5 }), false);
});

// The canvas view: the image is drawn at `scale`, with its top-left corner at (x, y) in screen pixels.
export type View = { scale: number; x: number; y: number };
export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

export const MIN_SCALE = 0.1;
export const MAX_SCALE = 5;

export function clampScale(scale: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

// Fit the whole image inside the box, centred, with some margin around it.
export function fitView(image: Size, box: Size, margin = 0.9): View {
  const scale = clampScale(
    Math.min(box.width / image.width, box.height / image.height) * margin
  );
  return {
    scale,
    x: (box.width - image.width * scale) / 2,
    y: (box.height - image.height * scale) / 2,
  };
}

// Zoom by `factor`, keeping the image point under screen `point` in the same place.
export function zoomAt(view: View, factor: number, point: Point): View {
  const scale = clampScale(view.scale * factor);
  const k = scale / view.scale;
  return {
    scale,
    x: point.x - (point.x - view.x) * k,
    y: point.y - (point.y - view.y) * k,
  };
}

// Image points are fractions of the image size: (0, 0) is the top-left corner, (1, 1) the bottom-right.
// Fractions keep a pin on the same spot even if the image is swapped for a larger or smaller copy.
export function imageToScreen(point: Point, view: View, image: Size): Point {
  return {
    x: view.x + point.x * image.width * view.scale,
    y: view.y + point.y * image.height * view.scale,
  };
}

export function screenToImage(point: Point, view: View, image: Size): Point {
  return {
    x: (point.x - view.x) / (image.width * view.scale),
    y: (point.y - view.y) / (image.height * view.scale),
  };
}

// Also used to reject bad pin data from the room, so it checks the type at runtime.
export function isOnImage(point: Point) {
  return [point.x, point.y].every(
    (n) => Number.isFinite(n) && n >= 0 && n <= 1
  );
}

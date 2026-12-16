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

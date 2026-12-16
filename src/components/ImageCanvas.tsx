import { useRef, type PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import type { Point, View } from "../lib/viewport";

// A press that moves less than this is a click, not a pan.
const CLICK_SLOP = 3;

// Draws the image at the given view. Reports drags as pan deltas and clicks as box-relative points.
export function ImageCanvas({
  src,
  alt,
  view,
  onPan,
  onClick,
}: {
  src: StaticImageData;
  alt: string;
  view: View | null;
  onPan: (dx: number, dy: number) => void;
  onClick: (point: Point) => void;
}) {
  // The current press: where it started, the last pointer position, and whether it became a pan.
  const press = useRef<{ start: Point; last: Point; panning: boolean } | null>(
    null
  );

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    // Keep receiving moves even if the pointer leaves the box.
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = { x: e.clientX, y: e.clientY };
    press.current = { start: point, last: point, panning: false };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p) return;
    const moved = Math.hypot(e.clientX - p.start.x, e.clientY - p.start.y);
    if (!p.panning && moved < CLICK_SLOP) return;
    p.panning = true;
    onPan(e.clientX - p.last.x, e.clientY - p.last.y);
    p.last = { x: e.clientX, y: e.clientY };
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (press.current && !press.current.panning) {
      const box = e.currentTarget.getBoundingClientRect();
      onClick({ x: e.clientX - box.left, y: e.clientY - box.top });
    }
    press.current = null;
  }

  return (
    <div
      className="image-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (press.current = null)}
    >
      <Image
        src={src}
        alt={alt}
        // Serve the original file: resized copies would go blurry when zoomed in.
        unoptimized
        preload
        placeholder="blur"
        draggable={false}
        style={{
          visibility: view ? "visible" : "hidden",
          transform: view
            ? `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
            : undefined,
        }}
      />
    </div>
  );
}

import { useRef, type PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import type { Point, View } from "../lib/viewport";

// Draws the image at the given view and reports drags as pan deltas.
export function ImageCanvas({
  src,
  alt,
  view,
  onPan,
}: {
  src: StaticImageData;
  alt: string;
  view: View | null;
  onPan: (dx: number, dy: number) => void;
}) {
  // Last pointer position while panning; null when not panning.
  const dragFrom = useRef<Point | null>(null);

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    // Keep receiving moves even if the pointer leaves the box.
    e.currentTarget.setPointerCapture(e.pointerId);
    dragFrom.current = { x: e.clientX, y: e.clientY };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const from = dragFrom.current;
    if (!from) return;
    dragFrom.current = { x: e.clientX, y: e.clientY };
    onPan(e.clientX - from.x, e.clientY - from.y);
  }

  function stopPanning() {
    dragFrom.current = null;
  }

  return (
    <div
      className="image-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopPanning}
      onPointerCancel={stopPanning}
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

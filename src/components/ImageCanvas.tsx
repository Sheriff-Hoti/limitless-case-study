import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import { fitView, zoomAt, type Point, type View } from "../lib/viewport";
import { ZoomControls } from "./ZoomControls";

const ZOOM_STEP = 1.25;

export function ImageCanvas({
  src,
  alt,
}: {
  src: StaticImageData;
  alt: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  // Null until the first fit, which needs the box size from the DOM.
  const [view, setView] = useState<View | null>(null);
  // Last pointer position while panning; null when not panning.
  const dragFrom = useRef<Point | null>(null);

  // The static import gives us the image size at build time, so we can fit before it loads.
  function fit() {
    setView(fitView(src, boxRef.current!.getBoundingClientRect()));
  }

  // Layout effect so the first paint already has the fitted view.
  useLayoutEffect(fit, [src]);

  // Button zoom is centred on the middle of the screen.
  function zoom(factor: number) {
    const box = boxRef.current!.getBoundingClientRect();
    setView(
      (v) => v && zoomAt(v, factor, { x: box.width / 2, y: box.height / 2 })
    );
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    // Keep receiving moves even if the pointer leaves the box.
    e.currentTarget.setPointerCapture(e.pointerId);
    dragFrom.current = { x: e.clientX, y: e.clientY };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const from = dragFrom.current;
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    dragFrom.current = { x: e.clientX, y: e.clientY };
    setView((v) => v && { ...v, x: v.x + dx, y: v.y + dy });
  }

  function stopPanning() {
    dragFrom.current = null;
  }

  return (
    <>
      <div
        ref={boxRef}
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
      {/* Outside the pan box, so pointer capture there can't swallow button clicks. */}
      {view && (
        <ZoomControls
          scale={view.scale}
          onZoomIn={() => zoom(ZOOM_STEP)}
          onZoomOut={() => zoom(1 / ZOOM_STEP)}
          onReset={fit}
        />
      )}
    </>
  );
}

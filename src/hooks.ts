import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useThreads } from "@liveblocks/react/suspense";
import { fitView, zoomAt, type Size, type View } from "./lib/viewport";

// Returns the highest z-index of all threads
export function useMaxZIndex() {
  const { threads } = useThreads();

  return useMemo(() => {
    let max = 0;
    for (const thread of threads) {
      if (thread.metadata.zIndex > max) {
        max = thread.metadata.zIndex;
      }
    }
    return max;
  }, [threads]);
}

const ZOOM_STEP = 1.25;

// Owns the canvas view (zoom + pan). `boxRef` goes on the element the image is drawn in.
export function useViewport(image: Size) {
  const boxRef = useRef<HTMLDivElement>(null);
  // Null until the first fit, which needs the box size from the DOM.
  const [view, setView] = useState<View | null>(null);

  const fit = useCallback(() => {
    setView(fitView(image, boxRef.current!.getBoundingClientRect()));
  }, [image]);

  // Layout effect so the first paint already has the fitted view.
  useLayoutEffect(fit, [fit]);

  // Button zoom is centred on the middle of the box.
  function zoomBy(factor: number) {
    const box = boxRef.current!.getBoundingClientRect();
    setView(
      (v) => v && zoomAt(v, factor, { x: box.width / 2, y: box.height / 2 })
    );
  }

  return {
    boxRef,
    view,
    fit,
    zoomIn: () => zoomBy(ZOOM_STEP),
    zoomOut: () => zoomBy(1 / ZOOM_STEP),
    panBy: (dx: number, dy: number) =>
      setView((v) => v && { ...v, x: v.x + dx, y: v.y + dy }),
  };
}

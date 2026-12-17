import { useControls, useTransformComponent } from "react-zoom-pan-pinch";

// Must be rendered inside <TransformWrapper>
export function ZoomControls() {
  const { zoomIn, zoomOut, resetTransform } = useControls();
  const scale = useTransformComponent(({ state }) => state.scale);

  return (
    <div className="zoom-controls">
      <button onClick={() => zoomOut()} aria-label="Zoom out">
        −
      </button>
      <button
        onClick={() => resetTransform()}
        aria-label="Fit image to screen"
        className="zoom-level"
      >
        {Math.round(scale * 100)}%
      </button>
      <button onClick={() => zoomIn()} aria-label="Zoom in">
        +
      </button>
    </div>
  );
}

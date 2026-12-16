export function ZoomControls({
  scale,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  return (
    <div className="zoom-controls">
      <button onClick={onZoomOut} aria-label="Zoom out">
        −
      </button>
      <button
        onClick={onReset}
        aria-label="Fit image to screen"
        className="zoom-level"
      >
        {Math.round(scale * 100)}%
      </button>
      <button onClick={onZoomIn} aria-label="Zoom in">
        +
      </button>
    </div>
  );
}

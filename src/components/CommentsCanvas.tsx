import { useThreads } from "@liveblocks/react/suspense";
import { PlaceThreadButton } from "./PlaceThreadButton";
import { CanvasThread } from "./CanvasThread";
import { ImageCanvas } from "./ImageCanvas";
import { ZoomControls } from "./ZoomControls";
import { useViewport } from "../hooks";
import { imageToScreen } from "../lib/viewport";
import canvasImage from "../../public/canvas.jpg";

export function CommentsCanvas() {
  const { threads } = useThreads();
  const { boxRef, view, fit, zoomIn, zoomOut, panBy } =
    useViewport(canvasImage);

  return (
    <div
      ref={boxRef}
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <ImageCanvas
        src={canvasImage}
        alt="Fjord seen from a cliff"
        view={view}
        onPan={panBy}
      />
      {view && (
        <>
          <div style={{ isolation: "isolate" }}>
            {threads.map((thread) => (
              <CanvasThread
                key={thread.id}
                thread={thread}
                // Pins store an image spot; place them where that spot is drawn right now.
                position={imageToScreen(thread.metadata, view, canvasImage)}
              />
            ))}
          </div>
          <ZoomControls
            scale={view.scale}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={fit}
          />
        </>
      )}
      <PlaceThreadButton />
    </div>
  );
}

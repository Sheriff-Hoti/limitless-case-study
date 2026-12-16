import { useState } from "react";
import { useThreads } from "@liveblocks/react/suspense";
import { NewThreadComposer } from "./NewThreadComposer";
import { CanvasThread } from "./CanvasThread";
import { ImageCanvas } from "./ImageCanvas";
import { ZoomControls } from "./ZoomControls";
import { useViewport } from "../hooks";
import {
  imageToScreen,
  isOnImage,
  screenToImage,
  type Point,
} from "../lib/viewport";
import canvasImage from "../../public/canvas.jpg";

export function CommentsCanvas() {
  const { threads } = useThreads();
  // Anyone in the room can write thread metadata, so skip pins that aren't on the image
  const pinnedThreads = threads.filter((thread) => isOnImage(thread.metadata));
  const { boxRef, view, fit, zoomIn, zoomOut, panBy } =
    useViewport(canvasImage);
  // The image spot of the comment being written, if any
  const [draft, setDraft] = useState<Point | null>(null);

  function handleImageClick(point: Point) {
    if (!view) return;
    const spot = screenToImage(point, view, canvasImage);
    // Clicks on the empty area around the image don't start a comment
    setDraft(isOnImage(spot) ? spot : null);
  }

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
        onClick={handleImageClick}
      />
      {view && (
        <>
          <div style={{ isolation: "isolate" }}>
            {pinnedThreads.map((thread) => (
              <CanvasThread
                key={thread.id}
                thread={thread}
                // Pins store an image spot; place them where that spot is drawn right now.
                position={imageToScreen(thread.metadata, view, canvasImage)}
              />
            ))}
          </div>
          {draft && (
            <NewThreadComposer
              // New spot, new composer: remount so it opens again
              key={`${draft.x},${draft.y}`}
              spot={draft}
              position={imageToScreen(draft, view, canvasImage)}
              onClose={() => setDraft(null)}
            />
          )}
          <ZoomControls
            scale={view.scale}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={fit}
          />
        </>
      )}
    </div>
  );
}

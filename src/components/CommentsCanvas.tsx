import { useThreads } from "@liveblocks/react/suspense";
import { PlaceThreadButton } from "./PlaceThreadButton";
import { CanvasThread } from "./CanvasThread";
import { ImageCanvas } from "./ImageCanvas";
import canvasImage from "../../public/canvas.jpg";

export function CommentsCanvas() {
  const { threads } = useThreads();

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <ImageCanvas src={canvasImage} alt="Fjord seen from a cliff" />
      <div style={{ isolation: "isolate" }}>
        {threads.map((thread) => (
          <CanvasThread key={thread.id} thread={thread} />
        ))}
      </div>
      <PlaceThreadButton />
    </div>
  );
}

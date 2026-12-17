import { CommentPin, FloatingComposer } from "@liveblocks/react-ui";
// Not the Suspense version: that one suspends the whole canvas until the live connection is ready.
import { useCreateThread, useSelf } from "@liveblocks/react";
import { KeepScale } from "react-zoom-pan-pinch";
import { useMaxZIndex } from "../hooks";

// Composer for a new thread pinned at `spot` (fractions of the image size)
export function PinComposer({
  spot,
  onCreated,
  onClose,
}: {
  spot: { x: number; y: number };
  onCreated: (threadId: string) => void;
  onClose: () => void;
}) {
  const createThread = useCreateThread();
  const creatorId = useSelf((me) => me.id);
  // Create the thread above the others
  const maxZIndex = useMaxZIndex();

  return (
    <FloatingComposer
      defaultOpen
      // Open towards the middle of the image, like CanvasThread
      side={spot.x > 0.5 ? "left" : "right"}
      onComposerSubmit={({ body, attachments }, event) => {
        // Create the thread ourselves (instead of the composer) so we get its id and can open it
        event.preventDefault();
        const thread = createThread({
          body,
          attachments,
          metadata: { x: spot.x, y: spot.y, zIndex: maxZIndex + 1 },
        });
        onCreated(thread.id);
      }}
      // Escape or a click outside closes the composer
      onOpenChange={(open) => !open && onClose()}
    >
      <KeepScale
        className="pin"
        style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
      >
        <CommentPin userId={creatorId ?? undefined} corner="top-left" />
      </KeepScale>
    </FloatingComposer>
  );
}

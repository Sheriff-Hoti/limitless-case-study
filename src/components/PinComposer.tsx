import { CommentPin, FloatingComposer } from "@liveblocks/react-ui";
// Not the Suspense version: that one suspends the whole canvas until the live connection is ready.
import { useCreateThread, useSelf } from "@liveblocks/react";
import { useMaxZIndex } from "../hooks";
import type { Point } from "../lib/viewport";

// Composer for a new thread at `spot` (image fractions), drawn at screen `position`.
export function PinComposer({
  spot,
  position,
  onCreated,
  onClose,
}: {
  spot: Point;
  position: Point;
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
      <CommentPin
        userId={creatorId ?? undefined}
        corner="top-left"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      />
    </FloatingComposer>
  );
}

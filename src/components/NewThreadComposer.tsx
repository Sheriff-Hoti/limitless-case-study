import { CommentPin, FloatingComposer } from "@liveblocks/react-ui";
import { useSelf } from "@liveblocks/react/suspense";
import { useMaxZIndex } from "../hooks";
import type { Point } from "../lib/viewport";

// Composer for a new thread at `spot` (image fractions), drawn at screen `position`.
export function NewThreadComposer({
  spot,
  position,
  onClose,
}: {
  spot: Point;
  position: Point;
  onClose: () => void;
}) {
  const creatorId = useSelf((me) => me.id);
  // Create the thread above the others
  const maxZIndex = useMaxZIndex();

  return (
    <FloatingComposer
      defaultOpen
      metadata={{ x: spot.x, y: spot.y, zIndex: maxZIndex + 1 }}
      onComposerSubmit={onClose}
      // Escape or a click outside closes the composer
      onOpenChange={(open) => !open && onClose()}
    >
      <CommentPin
        userId={creatorId}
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

import { useMemo, useState } from "react";
import { FloatingThread, CommentPin } from "@liveblocks/react-ui";
import { ThreadData } from "@liveblocks/client";
import { useMaxZIndex } from "../hooks";
import type { Point } from "../lib/viewport";

// A comment pin at a screen position that opens its thread when clicked
export function CanvasThread({
  thread,
  position,
}: {
  thread: ThreadData;
  position: Point;
}) {
  // Open threads that have just been created
  const defaultOpen = useMemo(() => {
    return Number(new Date()) - Number(new Date(thread.createdAt)) <= 100;
  }, [thread]);
  const [isOpen, setIsOpen] = useState(defaultOpen);

  // Used to set z-index higher than other threads when open
  const maxZIndex = useMaxZIndex();
  const currentZIndex = isOpen ? maxZIndex + 1 : thread.metadata?.zIndex || 0;

  return (
    <FloatingThread
      thread={thread}
      open={isOpen}
      onOpenChange={setIsOpen}
      defaultOpen={defaultOpen}
      side="right"
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
          zIndex: currentZIndex,
        }}
      >
        <CommentPin userId={thread.comments[0]?.userId} corner="top-left" />
      </div>
    </FloatingThread>
  );
}

import { useEffect } from "react";
import { FloatingThread, CommentPin } from "@liveblocks/react-ui";
import { ThreadData } from "@liveblocks/client";
import { useMaxZIndex } from "../hooks";
import type { Point } from "../lib/viewport";

// A comment pin at a screen position that opens its thread when clicked
export function CanvasThread({
  thread,
  position,
  open,
  onOpenChange,
}: {
  thread: ThreadData;
  position: Point;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Open threads that have just been created
  useEffect(() => {
    if (Date.now() - new Date(thread.createdAt).getTime() <= 100) {
      onOpenChange(true);
    }
    // Only on mount: a thread is "just created" once.
  }, []);

  // Used to set z-index higher than other threads when open
  const maxZIndex = useMaxZIndex();
  const currentZIndex = open ? maxZIndex + 1 : thread.metadata?.zIndex || 0;

  return (
    <FloatingThread
      thread={thread}
      open={open}
      onOpenChange={onOpenChange}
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

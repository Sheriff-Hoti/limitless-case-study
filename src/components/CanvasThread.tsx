import { FloatingThread, CommentPin } from "@liveblocks/react-ui";
import { ThreadData } from "@liveblocks/client";
import { KeepScale } from "react-zoom-pan-pinch";
import { useMaxZIndex, usePopupSide } from "../hooks";

// A comment pin on the image that opens its thread when clicked
export function CanvasThread({
  thread,
  open,
  onOpenChange,
}: {
  thread: ThreadData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Used to set z-index higher than other threads when open
  const maxZIndex = useMaxZIndex();
  const currentZIndex = open ? maxZIndex + 1 : thread.metadata.zIndex;
  const side = usePopupSide(thread.metadata.x);

  return (
    <FloatingThread
      thread={thread}
      open={open}
      onOpenChange={onOpenChange}
      side={side}
    >
      <KeepScale
        className="pin"
        style={{
          left: `${thread.metadata.x * 100}%`,
          top: `${thread.metadata.y * 100}%`,
          zIndex: currentZIndex,
        }}
      >
        <CommentPin userId={thread.comments[0]?.userId} corner="top-left" />
      </KeepScale>
    </FloatingThread>
  );
}

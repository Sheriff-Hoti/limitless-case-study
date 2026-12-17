"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { useStatus, useThreads } from "@liveblocks/react/suspense";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { toast } from "sonner";
import { CanvasThread } from "./CanvasThread";
import { PinComposer } from "./PinComposer";
import { ZoomControls } from "./ZoomControls";
import canvasImage from "../../public/canvas.jpg";

export function CommentsCanvas() {
  const { threads } = useThreads();
  const status = useStatus();
  // Spot of the comment being written, as fractions of the image size
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null);
  // Only one thread is open at a time
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  // Whether a thread or composer was open when the current press started
  const popupWasOpen = useRef(false);
  const [imageFailed, setImageFailed] = useState(false);
  // Bumped on retry, so the image remounts and the browser requests it again
  const [imageAttempt, setImageAttempt] = useState(0);

  // The library swallows the click after a drag, so this only fires on real clicks.
  function handleImageClick(e: MouseEvent<HTMLDivElement>) {
    // The popup already closed itself on pointer down; this click only dismisses it.
    if (popupWasOpen.current) return;
    // Clicks on pins (and, through React portals, inside popups) bubble up here too.
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setDraft({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }

  // Pins and zoom only make sense on top of the image, so show just the error.
  if (imageFailed) {
    return (
      <div className="error">
        <p>Couldn&apos;t load the image.</p>
        <button
          onClick={() => {
            setImageFailed(false);
            setImageAttempt((n) => n + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      onPointerDownCapture={() => {
        // The open thread can vanish (failed save, deleted by someone else), so check it still exists.
        popupWasOpen.current =
          threads.some((thread) => thread.id === openThreadId) ||
          draft !== null;
      }}
      // Liveblocks throws unhandled on network errors and drops the comment, so hold
      // every composer submit (new pin, reply, edit) while offline; the text stays.
      onSubmitCapture={(e) => {
        if (status === "connected") return;
        e.preventDefault();
        // The "connection lost" toast waits a few seconds, so say why nothing was sent.
        toast(
          "Not connected right now. Your comment is kept, send it again in a moment.",
          { id: "send-blocked" }
        );
      }}
    >
      <TransformWrapper
        fitOnInit
        minScale={0.1}
        maxScale={5}
        // Scale added per pixel of wheel delta; the default 0.015 jumps ~150% per notch
        wheel={{ step: 0.002 }}
        // A click places a comment, so a double-click shouldn't also zoom
        doubleClick={{ disabled: true }}
      >
        <TransformComponent
          wrapperClass="canvas-wrapper"
          // Inline, because the library's injected CSS would override a class
          wrapperStyle={{ width: "100vw", height: "100vh" }}
        >
          {/* Pins sit inside the zoomed content, so they follow the image on their own.
              The click goes on this div: the library turns off pointer events on images. */}
          <div className="canvas-content" onClick={handleImageClick}>
            <Image
              key={imageAttempt}
              src={canvasImage}
              alt="Fjord seen from a cliff"
              // Serve the original file: resized copies would go blurry when zoomed in.
              unoptimized
              preload
              placeholder="blur"
              draggable={false}
              onError={() => setImageFailed(true)}
            />
            {threads.map((thread) => (
              <CanvasThread
                key={thread.id}
                thread={thread}
                open={openThreadId === thread.id}
                onOpenChange={(open) =>
                  setOpenThreadId((id) =>
                    open ? thread.id : id === thread.id ? null : id
                  )
                }
              />
            ))}
            {draft && (
              <PinComposer
                key={`${draft.x},${draft.y}`}
                spot={draft}
                onCreated={(threadId) => {
                  setDraft(null);
                  setOpenThreadId(threadId);
                }}
                onClose={() => setDraft(null)}
              />
            )}
          </div>
        </TransformComponent>
        <ZoomControls />
      </TransformWrapper>
    </div>
  );
}

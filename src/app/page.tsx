"use client";

import { RoomProvider } from "@liveblocks/react/suspense";
import { Loading } from "../components/Loading";
import { ClientSideSuspense } from "@liveblocks/react";
import { ErrorBoundary } from "react-error-boundary";
import { CommentsCanvas } from "../components/CommentsCanvas";
import { ConnectionToasts } from "../components/ConnectionToasts";

// Pins store image fractions; the example's old room has screen-pixel pins, so this app uses its own room.
const ROOM_ID = "limitless:image-comments";

export default function Page() {
  return (
    <RoomProvider id={ROOM_ID}>
      <ConnectionToasts />
      <ErrorBoundary
        fallback={
          <div className="error">There was an error while getting threads.</div>
        }
      >
        <ClientSideSuspense fallback={<Loading />}>
          <CommentsCanvas />
        </ClientSideSuspense>
      </ErrorBoundary>
    </RoomProvider>
  );
}


import { ErrorBoundary } from "react-error-boundary";
import { ClientSideSuspense, RoomProvider } from "./Providers";
import { Loading } from "../components/Loading";
import { CommentsCanvas } from "../components/CommentsCanvas";
import { CommentsLoadError } from "../components/CommentsLoadError";
import { ConnectionToasts } from "../components/ConnectionToasts";

// Pins store image fractions; the example's old room has screen-pixel pins, so this app uses its own room.
const ROOM_ID = "limitless:image-comments";

export default function Page() {
  return (
    <RoomProvider id={ROOM_ID}>
      <ConnectionToasts />
      <ErrorBoundary fallback={<CommentsLoadError />}>
        <ClientSideSuspense fallback={<Loading />}>
          <CommentsCanvas />
        </ClientSideSuspense>
      </ErrorBoundary>
    </RoomProvider>
  );
}

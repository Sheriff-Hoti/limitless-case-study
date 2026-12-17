"use client";

import { toast, Toaster } from "sonner";
import { useErrorListener, useLostConnectionListener } from "@liveblocks/react";

// One id, so each connection toast replaces the previous one.
const CONNECTION_TOAST_ID = "connection";

function showFailed() {
  toast.error("Couldn't reconnect. Comments won't sync until you reload.", {
    id: CONNECTION_TOAST_ID,
    duration: Infinity,
    action: { label: "Reload", onClick: () => location.reload() },
  });
}

// Liveblocks waits a few seconds before reporting "lost", so short blips don't show a toast.
export function ConnectionToasts() {
  useLostConnectionListener((event) => {
    if (event === "lost") {
      toast.warning(
        "Connection lost. Reconnecting… You can send comments again once you're back.",
        { id: CONNECTION_TOAST_ID, duration: Infinity }
      );
    } else if (event === "restored") {
      toast.success("Back online.", {
        id: CONNECTION_TOAST_ID,
        duration: 3000,
      });
    } else {
      showFailed();
    }
  });

  // Liveblocks shows comments optimistically and removes them if the server rejects them, so say why.
  useErrorListener((error) => {
    if (error.context.type === "ROOM_CONNECTION_ERROR") showFailed();
    else toast.error("Couldn't save your change. Please try again.");
  });

  return <Toaster position="top-center" richColors />;
}

import { useMemo, useSyncExternalStore } from "react";
import { useThreads } from "@liveblocks/react/suspense";

// Returns the highest z-index of all threads
export function useMaxZIndex() {
  const { threads } = useThreads();

  return useMemo(() => {
    let max = 0;
    for (const thread of threads) {
      if (thread.metadata.zIndex > max) {
        max = thread.metadata.zIndex;
      }
    }
    return max;
  }, [threads]);
}

const NARROW_QUERY = "(max-width: 640px)";

function subscribeToNarrow(onChange: () => void) {
  const query = matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Side a thread or composer opens on, for a pin `x` (fraction of the image width) across.
// Wide screens: towards the middle of the image. Narrow screens: below the pin, because a
// popup beside a pin has no room on either side, and Radix can only slide it up or down.
// Below, Radix can slide it sideways to stay on screen (and flips it above if needed).
export function usePopupSide(x: number) {
  const narrow = useSyncExternalStore(
    subscribeToNarrow,
    () => matchMedia(NARROW_QUERY).matches,
    () => false
  );
  if (narrow) return "bottom";
  return x > 0.5 ? "left" : "right";
}

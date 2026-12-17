"use client";

// Shown when the comments can't load. A full reload, because Liveblocks keeps a
// failed load for a few seconds and a soft reset would rethrow it.
export function CommentsLoadError() {
  return (
    <div className="error">
      <p>Couldn&apos;t load the comments.</p>
      <button onClick={() => location.reload()}>Reload</button>
    </div>
  );
}

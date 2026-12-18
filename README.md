# Image Commenting App

Figma-style comments on an image, built on [Liveblocks](https://liveblocks.io) and Next.js. Click anywhere on the image to leave a comment pinned to that spot, then pan and zoom freely while the pins stay put.

The original assignment is in [BRIEF.md](BRIEF.md).

## Setup

Requires Node.js and [pnpm](https://pnpm.io).

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Add your Liveblocks secret key. Create a free account at [liveblocks.io](https://liveblocks.io), copy the secret key from the dashboard, then:
   ```bash
   cp .env.example .env.local
   # set LIVEBLOCKS_SECRET_KEY=sk_... in .env.local
   ```
   The key is needed for both `pnpm dev` and `pnpm build`.
3. Run it:
   ```bash
   pnpm dev
   ```
   and open http://localhost:3000.

## How it works

### As a user, I can…

- **…click anywhere on the image to start a comment** at that exact spot. A composer opens next to a pin; once I post, the thread opens.
- **…drag to pan and zoom** with the mouse wheel, a pinch, or the `−` / `+` buttons. The percentage button fits the image back to the screen. Double-clicking doesn't zoom, because a click already starts a comment.
- **…trust that pins stay on their spot** at every zoom level and while panning. A pin placed on a person's head stays on that head at 10% and at 500%, and the pin itself stays the same size.
- **…open a thread and have it face inwards.** A pin on the right half of the image opens its thread to the left, a pin on the left half opens to the right, so threads don't hang off the edge of the image.
- **…open one thread at a time.** Clicking outside an open thread just closes it, instead of also starting a new comment.
- **…edit or delete my own comments** from the `⋯` menu on a comment. I stay the same user after a reload, so this still works for comments I posted earlier.
- **…use it on my phone.** On small screens, threads and the new-comment box open below the pin instead of beside it, so they always fit on screen.
- **…see other people's comments in real time**, through Liveblocks.

### Under the hood

- **Pan and zoom** use [react-zoom-pan-pinch](https://github.com/BetterTyped/react-zoom-pan-pinch). It handles dragging, wheel and pinch zoom, fitting the image on load, and ignoring the click at the end of a drag.
- **Pins are stored as fractions of the image** (`x` and `y` from 0 to 1) in the thread's metadata, not as screen pixels. They're rendered inside the same element that gets zoomed, at `left: x * 100%; top: y * 100%`, so the library's transform moves them together with the image. `KeepScale` cancels the zoom on the pin itself so it keeps its size.
- **The left/right flip** uses `side={x > 0.5 ? "left" : "right"}` on Liveblocks' `FloatingThread` / `FloatingComposer`. These are built on Radix popovers, which also flip or shift when the window edge is in the way. So the thread opens towards the middle of the image, and never off-screen. The rule lives in the `usePopupSide` hook.
- **Small screens** (640px wide or less): `usePopupSide` returns `"bottom"` instead. On a phone, a 350px popup has no room on either side of a pin. Radix can't move a side-opening popup sideways, but it can move one that opens below the pin, so it stays on screen.
- **Users** are a fixed demo list (`src/database.ts`). The auth route picks one at random on the first visit and remembers it in a `user` cookie, so you keep the same identity and can edit your own comments after a reload.
- **Room:** everyone joins one Liveblocks room, `limitless:image-comments` (set in `src/app/page.tsx`). The app has its own room because the Liveblocks example's room stores pins in screen pixels, which this app would draw off the image.
- **State** stays local to `CommentsCanvas`: the draft pin's position and the id of the open thread. Threads themselves live in Liveblocks (`useThreads`). No global store was needed.

## Error handling

| What goes wrong                      | What the user sees                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Connection lost**                  | A toast at the top centre: "Connection lost. Reconnecting…". It turns into "Back online." when the connection returns. Liveblocks waits a few seconds before reporting a loss, so short blips don't show anything.                                                                                                                                                |
| **Liveblocks gives up reconnecting** | An error toast with a **Reload** button.                                                                                                                                                                                                                                                                                                                          |
| **Posting while offline**            | The submit is held and the composer **keeps the text**, so it can be sent once the connection is back. A toast says "Not connected right now. Your comment is kept; send it again in a moment.", so a press during a short blip doesn't silently do nothing. Without this, Liveblocks would show the comment, then silently drop it and throw an unhandled error. |
| **The server rejects a save**        | The comment disappears (Liveblocks rolls it back) and a toast says "Couldn't save your change. Please try again."                                                                                                                                                                                                                                                 |
| **Empty comment**                    | Can't be sent: the Liveblocks composer blocks empty submits.                                                                                                                                                                                                                                                                                                      |
| **The comments don't load**          | "Couldn't load the comments." with a **Reload** button. Liveblocks retries on its own for about 35 seconds before this shows.                                                                                                                                                                                                                                     |
| **The image doesn't load**           | "Couldn't load the image." with a **Retry** button, in place of the canvas. Pins and zoom are hidden, since they only make sense on top of the image.                                                                                                                                                                                                             |

Toasts use [sonner](https://sonner.emilkowal.ski). The connection toasts share one id, so they replace each other instead of stacking.

## Known limits

- If the network is already down when the page first loads, no toast appears. Liveblocks only reports a lost connection after it has connected once.
- Deleting, reacting and resolving aren't held while offline the way posting is.
- If the server rejects a new comment, its text is lost, because Liveblocks has already cleared the composer.
- Right after the network drops, Liveblocks still counts as connected until a heartbeat goes unanswered: about 2 seconds, or up to 30 if the browser doesn't notice the drop (e.g. wifi up but no internet). A comment posted in that window is lost the same way.

## AI usage

**Tools:** [Claude Code](https://claude.com/claude-code), used heavily throughout.

**What I used it for:**

- **Setup:** starting from the Liveblocks example, switching to pnpm, and getting the project running.
- **Feature work:** placing pins, pan and zoom, the left/right flip, and the error handling.
- **Testing:** Claude Code drove a real browser (through the Orca CLI) to check every feature and every error case:
  - pins at several zoom levels and after panning;
  - threads flipping;
  - lost connections and reconnects;
  - comments posted while offline;
  - the server rejecting a save;
  - the image failing to load.

  It closed the live WebSocket, failed HTTP requests, and moved the image file out of the build output to get real 404s.

**What it got wrong, and what I changed:**

- **Pan and zoom.** The first version of pan and zoom was hand-written with Claude Code. The logic ended up cluttered and spread across several files: a custom viewport, coordinate maths, and its own handling for clicks versus drags. Pan, zoom and pins staying anchored are the core features of this app, so I replaced it all with react-zoom-pan-pinch. I had Claude audit the library first: maintainers, dependencies, install scripts, and what the code actually does. A well-tested library for the core interaction was worth more than custom code I'd have to maintain.
- **Offline comments.** At one point Claude concluded that Liveblocks retries comments posted while offline. When I asked how that worked, it checked the Liveblocks source and found the test had been wrong: Liveblocks keeps its own copy of `fetch`, so the test never failed any HTTP requests. In reality the comment is silently dropped and an unhandled error is thrown. That finding led to holding submits while offline.

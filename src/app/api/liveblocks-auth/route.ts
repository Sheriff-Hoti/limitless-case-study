import { Liveblocks } from "@liveblocks/node";
import { USERS } from "../../../database";
import { NextRequest, NextResponse } from "next/server";

/**
 * Authenticating your Liveblocks application
 * https://liveblocks.io/docs/api-reference/authentication
 */

const USER_COOKIE = "user";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(request: NextRequest) {
  if (!process.env.LIVEBLOCKS_SECRET_KEY) {
    return new NextResponse("Missing LIVEBLOCKS_SECRET_KEY", { status: 403 });
  }

  // Reuse the user saved in the cookie, so you stay the same person after a reload
  // and can still edit your own comments. Unknown names get a new random user.
  const savedName = request.cookies.get(USER_COOKIE)?.value;
  const user =
    USERS.find((u) => u.name === savedName) ??
    USERS[Math.floor(Math.random() * USERS.length)];

  // Create a session for the current user (access token auth)
  const session = liveblocks.prepareSession(user.id, {
    userInfo: { name: user.name, avatar: user.avatar },
  });

  // Use a naming pattern to allow access to rooms with a wildcard
  session.allow(`liveblocks:examples:*`, ["*:write"]);

  // Authorize the user and return the result
  const { status, body } = await session.authorize();
  const response = new NextResponse(body, { status });
  // The value is the user's name, e.g. "Charlie Layne"
  response.cookies.set(USER_COOKIE, user.name, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

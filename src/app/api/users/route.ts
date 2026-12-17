import { NextRequest, NextResponse } from "next/server";
import { USERS } from "../../../database";

/**
 * Get users' info from their ID
 * For `resolveUsers` in liveblocks.config.ts
 */

function getUser(userId: string) {
  const user = USERS.find((u) => u.id === userId);
  return user && { name: user.name, avatar: user.avatar };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userIds = searchParams.getAll("userIds");

  if (!userIds || !Array.isArray(userIds)) {
    return new NextResponse("Missing or invalid userIds", { status: 400 });
  }

  return NextResponse.json(userIds.map((userId) => getUser(userId)));
}

import { NextRequest, NextResponse } from "next/server";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { getRoomItems, getStoreMode } from "@/lib/store";
import { getStorageMode } from "@/lib/google-drive";
import { getNextMidnightBangkok } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const roomCode = normalizeRoomCode(code);

    if (!isValidRoomCode(roomCode)) {
      return NextResponse.json(
        { error: "Invalid room code" },
        { status: 400 }
      );
    }

    const items = await getRoomItems(roomCode);

    return NextResponse.json(
      {
        roomCode,
        items,
        nextResetAt: getNextMidnightBangkok().toISOString(),
        storageMode: getStorageMode(),
        storeMode: getStoreMode(),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("[GET /api/rooms/[code]/items]", error);
    return NextResponse.json(
      { error: "Failed to load room items" },
      { status: 500 }
    );
  }
}

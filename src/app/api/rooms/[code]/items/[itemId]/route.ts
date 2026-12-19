import { NextRequest, NextResponse } from "next/server";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { deleteRoomItem } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ code: string; itemId: string }> }
) {
  try {
    const { code, itemId } = await context.params;
    const roomCode = normalizeRoomCode(code);

    if (!isValidRoomCode(roomCode) || !itemId) {
      return NextResponse.json(
        { error: "Invalid room code or item ID" },
        { status: 400 }
      );
    }

    const deleted = await deleteRoomItem(roomCode, itemId);
    if (!deleted) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id: itemId });
  } catch (error) {
    console.error("[DELETE /api/rooms/[code]/items/[itemId]]", error);
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { addRoomItem } from "@/lib/store";
import { getNextMidnightBangkok } from "@/lib/time";
import type { RoomItem } from "@/types/room";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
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

    const body = (await req.json()) as {
      fileId?: string;
      fileName?: string;
      fileSize?: number;
      mimeType?: string;
    };

    const fileId = typeof body.fileId === "string" ? body.fileId.trim() : "";
    const fileName =
      typeof body.fileName === "string" ? body.fileName.trim() : "";
    const fileSize = typeof body.fileSize === "number" ? body.fileSize : 0;
    const mimeType =
      typeof body.mimeType === "string" && body.mimeType
        ? body.mimeType
        : "application/octet-stream";

    if (!fileId || !fileName) {
      return NextResponse.json(
        { error: "Missing uploaded file metadata" },
        { status: 400 }
      );
    }

    const now = new Date();
    const item: RoomItem = {
      id: crypto.randomUUID(),
      roomCode,
      type: "file",
      fileId,
      fileName,
      fileSize,
      mimeType,
      storageProvider: "google-drive",
      createdAt: now.toISOString(),
      expiresAt: getNextMidnightBangkok(now).toISOString(),
    };

    await addRoomItem(roomCode, item);

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/rooms/[code]/upload/complete]", error);
    return NextResponse.json(
      { error: "Failed to save uploaded file metadata" },
      { status: 500 }
    );
  }
}

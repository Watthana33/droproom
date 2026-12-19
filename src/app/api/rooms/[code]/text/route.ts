import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { addRoomItem } from "@/lib/store";
import { getNextMidnightBangkok } from "@/lib/time";
import type { RoomItem } from "@/types/room";

export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 100_000;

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

    const body = (await req.json()) as { text?: unknown };
    const text = typeof body.text === "string" ? body.text.trim() : "";

    if (!text) {
      return NextResponse.json(
        { error: "Text content cannot be empty" },
        { status: 400 }
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { error: "Text content exceeds maximum length (100,000 characters)" },
        { status: 413 }
      );
    }

    const now = new Date();
    const item: RoomItem = {
      id: crypto.randomUUID(),
      roomCode,
      type: "text",
      textContent: text,
      createdAt: now.toISOString(),
      expiresAt: getNextMidnightBangkok(now).toISOString(),
    };

    await addRoomItem(roomCode, item);

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/rooms/[code]/text]", error);
    return NextResponse.json(
      { error: "Failed to share text snippet" },
      { status: 500 }
    );
  }
}

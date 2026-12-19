import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { uploadFileToStorage } from "@/lib/google-drive";
import { addRoomItem } from "@/lib/store";
import { getNextMidnightBangkok } from "@/lib/time";
import type { RoomItem } from "@/types/room";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per file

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

    const formData = await req.formData();
    const files = formData
      .getAll("files")
      .concat(formData.getAll("file"))
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No valid files provided" },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            error: `File "${file.name}" exceeds the 50MB limit.`,
          },
          { status: 413 }
        );
      }
    }

    const createdItems: RoomItem[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mimeType = file.type || "application/octet-stream";

      const uploaded = await uploadFileToStorage({
        buffer,
        fileName: file.name,
        mimeType,
        roomCode,
      });

      const now = new Date();
      const item: RoomItem = {
        id: crypto.randomUUID(),
        roomCode,
        type: "file",
        fileId: uploaded.fileId,
        fileName: file.name,
        fileSize: file.size,
        mimeType,
        storageProvider: uploaded.storageProvider,
        createdAt: now.toISOString(),
        expiresAt: getNextMidnightBangkok(now).toISOString(),
      };

      await addRoomItem(roomCode, item);
      createdItems.push(item);
    }

    return NextResponse.json({ items: createdItems }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/rooms/[code]/upload]", error);
    const message =
      error instanceof Error ? error.message : "Failed to upload file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

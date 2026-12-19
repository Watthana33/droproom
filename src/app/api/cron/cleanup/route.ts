import { NextRequest, NextResponse } from "next/server";
import { clearExpiredRooms } from "@/lib/store";
import { cleanupOldDriveFolders } from "@/lib/google-drive";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Triggered daily at 00:00 Asia/Bangkok (17:00 UTC) by Vercel Cron or a server cron job.
 * 1. Clears expired room metadata entries from previous Bangkok days.
 * 2. Moves Google Drive room folders older than GOOGLE_DRIVE_RETENTION_DAYS (default: 7 days) to Trash.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const deletedRoomKeys = await clearExpiredRooms();
    const driveCleanup = await cleanupOldDriveFolders();

    return NextResponse.json({
      ok: true,
      deletedRoomKeys,
      driveCleanup,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[GET /api/cron/cleanup]", error);
    return NextResponse.json(
      { error: "Cleanup failed" },
      { status: 500 }
    );
  }
}

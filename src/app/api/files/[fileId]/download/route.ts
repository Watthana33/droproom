import { NextRequest, NextResponse } from "next/server";
import { downloadFileFromStorage } from "@/lib/google-drive";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await context.params;
    if (!fileId) {
      return NextResponse.json(
        { error: "Missing fileId" },
        { status: 400 }
      );
    }

    const inline = req.nextUrl.searchParams.get("inline") === "1";
    const file = await downloadFileFromStorage(fileId);

    const encodedName = encodeURIComponent(file.fileName);
    const fallbackAsciiName = file.fileName.replace(/[^\x20-\x7E]/g, "_");
    const dispositionType = inline ? "inline" : "attachment";

    const headers = new Headers();
    headers.set("Content-Type", file.mimeType || "application/octet-stream");
    headers.set(
      "Content-Disposition",
      `${dispositionType}; filename="${fallbackAsciiName}"; filename*=UTF-8''${encodedName}`
    );
    if (file.fileSize) {
      headers.set("Content-Length", String(file.fileSize));
    }
    headers.set("Cache-Control", inline ? "private, max-age=3600" : "no-store");

    return new NextResponse(file.stream, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("[GET /api/files/[fileId]/download]", error);
    const msg = error instanceof Error ? error.message : "Download failed";
    if (msg === "FILE_NOT_FOUND") {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to download file" },
      { status: 500 }
    );
  }
}

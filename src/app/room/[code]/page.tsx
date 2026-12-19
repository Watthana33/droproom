import { redirect } from "next/navigation";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/room-code";
import { RoomClient } from "@/components/RoomClient";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = normalizeRoomCode(code);

  if (!isValidRoomCode(normalized)) {
    redirect("/");
  }

  if (code !== normalized) {
    redirect(`/room/${normalized}`);
  }

  return <RoomClient roomCode={normalized} />;
}

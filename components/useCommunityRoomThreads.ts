"use client";

import { communityThreadsByRoom } from "@/components/CommunityFeed";
import type { CommunityRoom } from "@/data/communityRooms";
import { useLocalCommunityThreads } from "@/data/localCommunityThreads";

export default function useCommunityRoomThreads(room?: CommunityRoom) {
  const localThreads = useLocalCommunityThreads();
  if (!room) return [];

  return [
    ...(localThreads ?? []).filter((thread) => thread.room === room),
    ...communityThreadsByRoom[room],
  ];
}

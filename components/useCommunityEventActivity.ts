"use client";

import { useSyncExternalStore } from "react";
import { communityEvents, type CommunityEventSlug } from "@/data/communityEvents";

export type EventParticipationResult = {
  status: "completed" | "submitted";
  badge?: string;
  competitionOutcome?: string;
};

type EventActivity = Record<string, { progress: number; result?: EventParticipationResult }>;

const storageKey = "arnspace-community-event-activity";
const changedEvent = "arnspace-community-event-activity-change";
const sampleJoinedEvents = new Set<CommunityEventSlug>([
  "november-review-swap",
  "november-reading-hangout",
  "character-workshop",
  "short-story-contest",
]);
const sampleResults: Partial<Record<CommunityEventSlug, EventParticipationResult>> = {
  "character-workshop": { status: "completed", badge: "นักสร้างตัวละคร" },
  "short-story-contest": { status: "submitted", competitionOutcome: "ไม่ได้รับรางวัล" },
};
const sampleActivity: EventActivity = Object.fromEntries(
  communityEvents.flatMap(event => event.goal || sampleJoinedEvents.has(event.slug)
    ? [[event.slug, { progress: event.goal?.sampleProgress ?? 0, result: sampleResults[event.slug] }]]
    : [])
);

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) onChange();
  };
  window.addEventListener(changedEvent, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changedEvent, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function readStorage() {
  try {
    return window.localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function parseActivity(raw: string): EventActivity {
  try {
    const savedActivity: EventActivity = raw ? JSON.parse(raw) : {};
    const savedEntries = Object.entries(savedActivity).map(([slug, entry]) => {
      const fallback = sampleActivity[slug];
      const result = entry?.result ? { ...fallback?.result, ...entry.result } : fallback?.result;
      return [slug, { ...fallback, ...entry, result }];
    });
    return { ...sampleActivity, ...Object.fromEntries(savedEntries) };
  } catch {
    return sampleActivity;
  }
}

export function updateCommunityEventProgress(slug: string, progress: number) {
  try {
    const activity = parseActivity(readStorage());
    window.localStorage.setItem(storageKey, JSON.stringify({ ...activity, [slug]: { ...activity[slug], progress } }));
    window.dispatchEvent(new Event(changedEvent));
    return true;
  } catch {
    return false;
  }
}

export default function useCommunityEventActivity() {
  return parseActivity(useSyncExternalStore(subscribe, readStorage, () => ""));
}

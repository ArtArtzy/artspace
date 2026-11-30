"use client";

import { useMemo, useSyncExternalStore } from "react";
import { initialSchedulePublications, type Publication } from "./writer-schedule";

const storageKey = "arnspace.writer-schedule";
const changeEvent = "arnspace:writer-schedule-change";

type SavedPublication = Pick<Publication, "date" | "time"> & { status: "scheduled" | "published" };

function readSnapshot() {
  try {
    return localStorage.getItem(storageKey) ?? "{}";
  } catch {
    return "{}";
  }
}

function readUpdates(snapshot: string): Record<string, SavedPublication> {
  try {
    const saved: unknown = JSON.parse(snapshot);
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      return Object.fromEntries(Object.entries(saved).filter(([, value]) =>
        value && (value.status === "scheduled" || value.status === "published") &&
        typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
        typeof value.time === "string" && /^\d{2}:\d{2}$/.test(value.time) &&
        Number.isFinite(Date.parse(`${value.date}T${value.time}:00Z`))
      ));
    }
  } catch {
    // A malformed snapshot can be replaced by the next update.
  }
  return {};
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function useWriterScheduleItems() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => null);
  const items = useMemo(() => {
    if (snapshot === null) return initialSchedulePublications;
    const updates = readUpdates(snapshot);
    return initialSchedulePublications.map(item => {
      const update = updates[item.id];
      if (item.status === "published" || !update) return item;
      const { date, time, status } = update;
      return { ...item, date, time, status };
    });
  }, [snapshot]);
  return { items, loaded: snapshot !== null };
}

export function saveScheduleUpdates(items: readonly (SavedPublication & { id: string })[]) {
  const saved = readUpdates(readSnapshot());
  // A completed publication stays published if another tab still has an editor open.
  if (items.some(item => saved[item.id]?.status === "published")) return false;
  for (const { id, date, time, status } of items) saved[id] = { date, time, status };
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

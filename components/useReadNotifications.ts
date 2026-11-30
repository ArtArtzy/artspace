"use client";

import { useMemo, useSyncExternalStore } from "react";

const storageKey = "arnspace:read-notifications";
const changeEvent = "arnspace:notifications-change";
let fallback: string | undefined;

function readSnapshot() {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function readIds(snapshot: string): Set<string> {
  try {
    const values: unknown = JSON.parse(snapshot);
    if (Array.isArray(values)) return new Set(values.filter(value => typeof value === "string"));
  } catch {
    // An invalid snapshot is reset on the next read action.
  }
  return new Set();
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function useReadNotifications() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => "[]");
  return useMemo(() => readIds(snapshot), [snapshot]);
}

export function markNotificationRead(id: string) {
  const ids = readIds(readSnapshot());
  if (ids.has(id)) return;
  ids.add(id);
  const next = JSON.stringify([...ids]);
  try {
    localStorage.setItem(storageKey, next);
    fallback = undefined;
  } catch {
    fallback = next;
  }
  window.dispatchEvent(new Event(changeEvent));
}

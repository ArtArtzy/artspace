"use client";

import { useSyncExternalStore } from "react";

const blockedContactPrefix = "arnspace-messages-blocked:";
const blockedContactsChanged = "arnspace-messages-blocked-change";

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(blockedContactPrefix)) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(blockedContactsChanged, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(blockedContactsChanged, onChange);
  };
}

function getSnapshot() {
  try {
    const blocked = Object.keys(window.localStorage)
      .filter(key => key.startsWith(blockedContactPrefix))
      .map(key => window.localStorage.getItem(key))
      .filter((contact): contact is string => Boolean(contact));
    return JSON.stringify(blocked.sort());
  } catch {
    return "[]";
  }
}

export function setMessageContactBlocked(contact: string, blocked: boolean) {
  try {
    const key = blockedContactPrefix + encodeURIComponent(contact);
    if (blocked) window.localStorage.setItem(key, contact);
    else window.localStorage.removeItem(key);
    window.dispatchEvent(new Event(blockedContactsChanged));
    return true;
  } catch {
    return false;
  }
}

export default function useBlockedMessageContacts() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "[]");
  return new Set<string>(JSON.parse(snapshot));
}

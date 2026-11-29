import { getWriterAccount } from "@/data/writerAccounts";
import { writerSlug } from "@/components/writerData";

const followKeyPrefix = "arnspace-follow-writer:";
const followedAtKeyPrefix = "arnspace-writer-followed-at:";
const followChangedEvent = "arnspace-writer-follow-change";
const sampleFollowedWriters = new Set(["purplemoon", "Moonlit", "StoryLab", "MirrorInk", "VelvetNote", "PanelDawn"]);

function readStoredFollow(name: string) {
  return window.localStorage.getItem(followKeyPrefix + name);
}

function readFollowedPenNames(account: NonNullable<ReturnType<typeof getWriterAccount>>) {
  const stored = readStoredFollow(account.name);
  if (stored === "true") return account.penNames;
  if (stored === "false") return [];
  if (stored?.startsWith("[")) {
    const followed: string[] = JSON.parse(stored);
    return account.penNames.filter(name => followed.includes(name));
  }
  return account.penNames.filter(name => {
    const previous = readStoredFollow(name);
    return previous === null ? sampleFollowedWriters.has(name) : previous === "true";
  });
}

export function isWriterFollowed(author: string) {
  const account = getWriterAccount(author);
  const penName = account?.penNames.find(name => writerSlug(name) === writerSlug(author));
  try {
    if (account) {
      const followed = readFollowedPenNames(account);
      return penName ? followed.includes(penName) : followed.length === account.penNames.length;
    }
    const value = readStoredFollow(author);
    if (value !== null) return value === "true";
  } catch {
    // Use the sample defaults if storage is unavailable.
  }
  return sampleFollowedWriters.has(penName ?? author);
}

export function setWriterFollowed(author: string, followed: boolean) {
  const account = getWriterAccount(author);
  const penName = account?.penNames.find(name => writerSlug(name) === writerSlug(author));
  const targets = penName ? [penName] : account?.penNames ?? [author];
  const newFollows = followed ? targets.filter(name => !isWriterFollowed(name)) : [];

  try {
    let value = String(followed);
    if (account && penName) {
      const current = new Set(readFollowedPenNames(account));
      if (followed) current.add(penName);
      else current.delete(penName);
      value = JSON.stringify([...current]);
    }
    window.localStorage.setItem(followKeyPrefix + (account?.name ?? author), value);
  } catch {
    // Browsing remains available if storage is unavailable.
    return false;
  }

  try {
    const now = String(Date.now());
    for (const name of newFollows) window.localStorage.setItem(followedAtKeyPrefix + writerSlug(name), now);
    if (!followed) {
      for (const name of targets) window.localStorage.removeItem(followedAtKeyPrefix + writerSlug(name));
    }
  } catch {
    // Following still works if the recency metadata cannot be stored.
  }
  window.dispatchEvent(new Event(followChangedEvent));
  return true;
}

export function getWriterFollowedAt(author: string) {
  try {
    return Number(window.localStorage.getItem(followedAtKeyPrefix + writerSlug(author))) || 0;
  } catch {
    return 0;
  }
}

export function subscribeWriterFollows(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(followKeyPrefix) || event.key.startsWith(followedAtKeyPrefix)) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(followChangedEvent, onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(followChangedEvent, onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

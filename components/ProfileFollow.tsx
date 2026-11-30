"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { faCheck, faUserPlus, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useHomeAuth from "@/components/useHomeAuth";
import useWriterFollow from "@/components/useWriterFollow";

type ProfileFollowProps = {
  name: string;
  path: string;
  readerId?: string;
  penName?: boolean;
};

const readerFollowPrefix = "arnspace-follow-reader:";
const readerFollowEvent = "arnspace-reader-follow-change";

function subscribeReaderFollows(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(readerFollowPrefix)) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(readerFollowEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(readerFollowEvent, onChange);
  };
}

function useReaderFollow(readerId: string | undefined) {
  const key = readerId && readerFollowPrefix + readerId.normalize("NFC");
  const followed = useSyncExternalStore(subscribeReaderFollows, () => {
    try {
      return Boolean(key && window.localStorage.getItem(key) === "true");
    } catch {
      return false;
    }
  }, () => false);

  function toggleFollow() {
    if (!key) return;
    try {
      if (window.localStorage.getItem(key) === "true") window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, "true");
    } catch {
      return;
    }
    window.dispatchEvent(new Event(readerFollowEvent));
  }

  return { followed, toggleFollow };
}

export default function ProfileFollow({ name, path, readerId, penName }: ProfileFollowProps) {
  const isLoggedIn = useHomeAuth() === true;
  const writerFollow = useWriterFollow(name, isLoggedIn && readerId === undefined);
  const readerFollow = useReaderFollow(isLoggedIn ? readerId : undefined);
  const { followed, toggleFollow } = readerId === undefined ? writerFollow : readerFollow;
  const className = `${followed ? "ds-button-secondary text-arn-accent-soft" : "ds-button-primary"} inline-flex min-h-11 items-center justify-center gap-ds-2 whitespace-nowrap px-ds-3 text-ds-body-sm`;
  const accessibleLabel = `ติดตาม${penName ? "นามปากกา" : "โปรไฟล์"} ${name}`;
  const text = followed ? "กำลังติดตาม" : "ติดตาม";
  const followIcon = penName ? faUserPlus : faUsers;
  const label = <><FontAwesomeIcon aria-hidden="true" icon={followed ? faCheck : followIcon} /> {text}</>;

  return isLoggedIn ? (
    <button aria-label={accessibleLabel} aria-pressed={followed} className={className} onClick={toggleFollow} type="button">
      {label}
    </button>
  ) : (
    <Link aria-label={accessibleLabel} className={className} href={`/login?returnTo=${encodeURIComponent(path)}`}>{label}</Link>
  );
}

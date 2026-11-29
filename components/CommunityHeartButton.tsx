"use client";

import { useCallback, useSyncExternalStore } from "react";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const changeEvent = "arnspace-heart-change";
const unsavedHearts = new Map<string, boolean>();
const formatCount = new Intl.NumberFormat("th-TH");

function communityHeartKey(slug: string, commentId?: string) {
  return `arnspace-community-heart:${JSON.stringify([slug, commentId ?? null])}`;
}

function useHeart(key: string) {
  const readHeart = useCallback(() => {
    try {
      return unsavedHearts.get(key) ?? window.localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  }, [key]);
  const subscribe = useCallback((onChange: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) onChange();
    };
    const onHeart = (event: Event) => {
      if ((event as CustomEvent<string>).detail === key) onChange();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(changeEvent, onHeart);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(changeEvent, onHeart);
    };
  }, [key]);
  const liked = useSyncExternalStore(subscribe, readHeart, () => false);

  function toggleHeart() {
    const next = !readHeart();
    try {
      if (next) window.localStorage.setItem(key, "1");
      else window.localStorage.removeItem(key);
      unsavedHearts.delete(key);
    } catch {
      unsavedHearts.set(key, next);
    }
    window.dispatchEvent(new CustomEvent(changeEvent, { detail: key }));
  }

  return { liked, toggleHeart };
}

export function CommunityThreadHeartCount({ slug, count }: { slug: string; count: number }) {
  const { liked } = useHeart(communityHeartKey(slug));

  return (
    <span className={`inline-flex items-center gap-1 ${liked ? "text-arn-accent-soft" : ""}`}>
      <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faHeart} />
      <span className="sr-only">ยอดถูกใจ </span>{formatCount.format(count + Number(liked))}
    </span>
  );
}

export default function CommunityHeartButton({ slug, commentId, count = 0 }: { slug: string; commentId?: string; count?: number }) {
  return <HeartButton storageKey={communityHeartKey(slug, commentId)} label={commentId ? "ถูกใจคำตอบ" : "ถูกใจกระทู้"} count={count} />;
}

export function HeartButton({ storageKey, label, count = 0 }: { storageKey: string; label: string; count?: number }) {
  const { liked, toggleHeart } = useHeart(storageKey);
  const total = formatCount.format(count + Number(liked));

  return (
    <button
      aria-label={label}
      aria-pressed={liked}
      className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3 text-ds-meta aria-pressed:border-arn-accent aria-pressed:bg-arn-raised aria-pressed:text-arn-accent-soft"
      onClick={toggleHeart}
      type="button"
    >
      <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faHeart} />
      <span aria-live="polite">{total} ถูกใจ</span>
    </button>
  );
}

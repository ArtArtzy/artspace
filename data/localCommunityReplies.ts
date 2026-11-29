"use client";

import { useEffect, useState } from "react";
import { isCommunityImageData } from "@/data/communityAttachments";

export type LocalCommunityReply = {
  id: string;
  parentId: string | null;
  author: string;
  avatar?: string;
  body: string;
  image?: string;
  createdAt: number;
};

const changeEvent = "arnspace-community-replies-change";
const emptyReplies: LocalCommunityReply[] = [];

function storagePrefix(slug: string) {
  return `arnspace-community-reply:${encodeURIComponent(slug)}:`;
}

function isReply(value: unknown, id: string): value is LocalCommunityReply {
  if (!value || typeof value !== "object") return false;
  const reply = value as Partial<LocalCommunityReply>;
  return reply.id === id && (reply.parentId === null || typeof reply.parentId === "string")
    && typeof reply.author === "string" && typeof reply.body === "string"
    && (reply.avatar === undefined || typeof reply.avatar === "string")
    && typeof reply.createdAt === "number" && Number.isFinite(reply.createdAt)
    && (reply.image === undefined || isCommunityImageData(reply.image));
}

export function saveLocalCommunityReply(slug: string, fields: Omit<LocalCommunityReply, "id" | "createdAt">) {
  const reply: LocalCommunityReply = { ...fields, id: crypto.randomUUID(), createdAt: Date.now() };
  window.localStorage.setItem(storagePrefix(slug) + reply.id, JSON.stringify(reply));
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: slug }));
}

export function useLocalCommunityReplies(slug: string) {
  const [snapshot, setSnapshot] = useState({ slug, replies: emptyReplies });

  useEffect(() => {
    const prefix = storagePrefix(slug);

    function sync() {
      const replies: LocalCommunityReply[] = [];
      try {
        for (let index = 0; index < window.localStorage.length; index++) {
          const key = window.localStorage.key(index);
          if (!key?.startsWith(prefix)) continue;
          try {
            const reply: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
            if (isReply(reply, key.slice(prefix.length))) replies.push(reply);
          } catch {
            // Skip an unreadable reply and keep the remaining entries.
          }
        }
      } catch {
        // Stored replies are unavailable if the browser blocks local storage.
      }
      setSnapshot({ slug, replies: replies.sort((a, b) => a.createdAt - b.createdAt) });
    }

    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(prefix)) sync();
    }
    function onReply(event: Event) {
      if ((event as CustomEvent<string>).detail === slug) sync();
    }

    sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener(changeEvent, onReply);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(changeEvent, onReply);
    };
  }, [slug]);

  return snapshot.slug === slug ? snapshot.replies : emptyReplies;
}

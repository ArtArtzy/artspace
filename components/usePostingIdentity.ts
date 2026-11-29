"use client";

import { useSyncExternalStore } from "react";
import { defaultReaderIdentity, getWriterIdentities, readPenNamesSnapshot, readPostingIdentityId, readReaderAvatar, subscribePostingIdentity } from "@/data/reader-profile";
import { readReaderDisplayName } from "@/data/reader-preferences";

export default function usePostingIdentity() {
  const id = useSyncExternalStore(subscribePostingIdentity, readPostingIdentityId, () => defaultReaderIdentity.id);
  const name = useSyncExternalStore(subscribePostingIdentity, readReaderDisplayName, () => null);
  const avatar = useSyncExternalStore(subscribePostingIdentity, readReaderAvatar, () => defaultReaderIdentity.avatar);
  const penNames = useSyncExternalStore(subscribePostingIdentity, readPenNamesSnapshot, () => "[]");
  const reader = { ...defaultReaderIdentity, name: name ?? defaultReaderIdentity.name, avatar };
  const writers = getWriterIdentities(penNames);

  return {
    identity: writers.find((profile) => profile.id === id) ?? reader,
    reader,
    writers,
    profiles: [reader, ...writers],
  };
}

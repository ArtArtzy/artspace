"use client";

import { useEffect, useState } from "react";
import type { ReadModeId } from "@/components/ReadSubMenu";
import { getCatalogBookOrFallback } from "@/data/novelDetails";
import { getSampleReadingHistory, readReadingHistory, subscribeReadingHistory } from "@/data/readingHistory";

function toBooks(history: ReturnType<typeof readReadingHistory>) {
  return history.map(({ title, openedTitle, mode, episode }) => ({
    ...getCatalogBookOrFallback(title, mode),
    linkTitle: openedTitle,
    readMode: mode,
    resumeEpisode: episode,
  }));
}

export default function useReadingHistory(enabled = true, mode?: ReadModeId) {
  const [books, setBooks] = useState(() => toBooks(getSampleReadingHistory(mode)));

  useEffect(() => {
    if (!enabled) return;
    const sync = () => setBooks(toBooks(readReadingHistory(mode)));
    sync();
    return subscribeReadingHistory(sync);
  }, [enabled, mode]);

  return books;
}

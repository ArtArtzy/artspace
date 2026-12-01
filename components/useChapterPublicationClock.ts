"use client";

import { useEffect, useState } from "react";
import type { ChapterPublications } from "@/data/writer-chapter-publications";

export default function useChapterPublicationClock(publications?: ChapterPublications, enabled = true) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    function refresh() {
      window.clearTimeout(timer);
      const current = Date.now();
      setNow(current);
      const next = Object.values(publications ?? {}).reduce((earliest, entry) =>
        entry?.at != null && entry.at > current ? Math.min(earliest, entry.at) : earliest, Infinity);
      if (Number.isFinite(next)) timer = window.setTimeout(refresh, Math.min(next - current, 2_147_483_647));
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.clearTimeout(timer);
    };
  }, [enabled, publications]);

  return now;
}

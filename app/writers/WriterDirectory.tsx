"use client";

import { useSyncExternalStore } from "react";
import { WriterGrid } from "@/components/CommunitySection";
import { writerAccounts } from "@/data/writerAccounts";

const tabletQuery = "(min-width: 768px)";
const mobileLimit = 2 * 10;
// Three columns × ten rows on tablet, six columns × five rows on desktop.
const largerScreenLimit = 30;

function subscribeToLayout(onChange: () => void) {
  const query = window.matchMedia(tabletQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getWriterLimit() {
  return window.matchMedia(tabletQuery).matches ? largerScreenLimit : mobileLimit;
}

export default function WriterDirectory() {
  const limit = useSyncExternalStore(subscribeToLayout, getWriterLimit, () => mobileLimit);
  return <WriterGrid writers={writerAccounts.slice(0, limit)} />;
}

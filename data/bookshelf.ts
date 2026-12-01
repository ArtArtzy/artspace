import type { ReadModeId } from "@/components/ReadSubMenu";
import { findCatalogBook, getCatalogBookMode } from "@/data/novelDetails";
import { bookshelfSamples } from "@/data/bookshelf-samples";

export const bookshelfHref = "/read?bookshelf=all";
const bookshelfStorageKey = "arnspace-bookshelf";
const bookshelfChangedEvent = "arnspace-bookshelf-change";

export type BookshelfEntry = { title: string; mode: ReadModeId };

export function bookshelfEntryKey({ title, mode }: BookshelfEntry) {
  return `${mode}:${title}`;
}

function resolveStoredEntry(value: unknown): BookshelfEntry | undefined {
  if (typeof value === "string") {
    const title = value.trim();
    if (!title) return undefined;
    const mode = getCatalogBookMode({ title });
    const book = findCatalogBook(title, mode) ?? findCatalogBook(title);
    return book ? { title: book.title, mode: getCatalogBookMode(book) } : { title, mode };
  }
  if (value && typeof value === "object" && "title" in value && "mode" in value
    && typeof value.title === "string" && value.title.trim()
    && (value.mode === "novel" || value.mode === "fanfic" || value.mode === "cartoon")) {
    const title = value.title.trim();
    const book = findCatalogBook(title, value.mode) ?? findCatalogBook(title);
    return { title: book?.title ?? title, mode: book?.mode ?? value.mode };
  }
}

export function readBookshelf(): BookshelfEntry[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(bookshelfStorageKey) ?? "[]");
    const savedEntries = stored && typeof stored === "object" && "entries" in stored && Array.isArray(stored.entries)
      ? stored.entries
      : [...bookshelfSamples.slice().reverse(), ...(Array.isArray(stored) ? stored : [])];
    const entries = new Map<string, BookshelfEntry>();
    for (const value of savedEntries) {
      const entry = resolveStoredEntry(value);
      if (!entry) continue;
      const key = bookshelfEntryKey(entry);
      entries.delete(key);
      entries.set(key, entry);
    }
    return [...entries.values()];
  } catch {
    return [];
  }
}

export function setBookshelfSaved(entry: BookshelfEntry, saved: boolean) {
  const key = bookshelfEntryKey(entry);
  try {
    const entries = readBookshelf().filter(item => bookshelfEntryKey(item) !== key);
    if (saved) entries.push(entry);
    window.localStorage.setItem(bookshelfStorageKey, JSON.stringify({ entries }));
    window.dispatchEvent(new Event(bookshelfChangedEvent));
    return true;
  } catch {
    return false;
  }
}

export function subscribeBookshelf(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === bookshelfStorageKey) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(bookshelfChangedEvent, onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(bookshelfChangedEvent, onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

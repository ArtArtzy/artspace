import { normalizeSecondaryCategories } from "@/data/storyCategories";
import { readBookRating, type BookRating } from "@/data/bookRatings";
import { previewWriterProjects, previewWriterStoryDetails } from "@/data/writer-projects";
import type { ReaderBio } from "@/data/reader-preferences";
import { readWriterSynopsis } from "@/data/writer-synopsis";

export const writerDraftsKey = "arnspace-writer-drafts";
export const untitledWriterDraft = "เรื่องยังไม่มีชื่อ";

type WriterDraftFields = {
  id: string;
  title: string;
  penName?: string;
  penNameId?: string;
  description: string;
  synopsis?: string | ReaderBio;
  chapterTitles?: string[];
  plannedChapterCount?: number;
  cover: string;
  coverIsAi?: boolean;
  allowScreenshots?: boolean;
  allowReaderComments?: boolean;
  category: string;
  bookRating?: BookRating;
  secondaryCategories: string[];
  tags: string[];
  createdAt: string;
};

export type WriterDraft = WriterDraftFields & (
  | { mode: "novel" | "fanfic"; format: "prose" | "chat" }
  | { mode: "cartoon"; format?: never }
);

type StoredWriterDraft = Omit<WriterDraftFields, "synopsis" | "chapterTitles" | "plannedChapterCount" | "secondaryCategories" | "bookRating" | "coverIsAi" | "allowScreenshots" | "allowReaderComments"> & {
  synopsis?: unknown;
  chapterTitles?: unknown;
  plannedChapterCount?: unknown;
  secondaryCategories?: unknown;
  bookRating?: unknown;
  coverIsAi?: unknown;
  allowScreenshots?: unknown;
  allowReaderComments?: unknown;
  mode?: unknown;
  format?: unknown;
};

function isPlannedChapterCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function parseWriterStories(entries: unknown[]): WriterDraft[] {
  return entries
    .filter((item): item is StoredWriterDraft => {
      if (!item || typeof item !== "object") return false;
      const draft = item as Partial<StoredWriterDraft>;
      return typeof draft.id === "string" && typeof draft.title === "string" && typeof draft.description === "string" && typeof draft.cover === "string" && typeof draft.category === "string" && Array.isArray(draft.tags) && draft.tags.every((tag: unknown) => typeof tag === "string") && typeof draft.createdAt === "string";
    })
    .flatMap(({ mode: storedMode, format, ...draft }): WriterDraft[] => {
      const mode = storedMode ?? "novel";
      const category = draft.category.trim() || (storedMode === undefined ? "อื่น ๆ" : "");
      const fields = { ...draft, category, coverIsAi: readCoverIsAi(draft), bookRating: readBookRating(draft.bookRating), secondaryCategories: normalizeSecondaryCategories(category, draft.secondaryCategories),
        synopsis: typeof draft.synopsis === "string" ? draft.synopsis : readWriterSynopsis(draft.synopsis),
        chapterTitles: Array.isArray(draft.chapterTitles) ? draft.chapterTitles.filter((title): title is string => typeof title === "string" && Boolean(title.trim())) : undefined,
        plannedChapterCount: isPlannedChapterCount(draft.plannedChapterCount) ? draft.plannedChapterCount : undefined,
        allowScreenshots: draft.allowScreenshots !== false,
        allowReaderComments: draft.allowReaderComments !== false,
      };
      if (mode === "cartoon") return [{ ...fields, mode }];
      if ((mode === "novel" || mode === "fanfic") && (format === "prose" || format === "chat")) {
        return [{ ...fields, mode, format }];
      }
      return [];
    });
}

export function readWriterDrafts(): WriterDraft[] {
  return parseWriterStories(readStoredWriterDrafts()).filter(({ id }) => !previewWriterStoryDetails.has(id));
}

export function readManagedWriterStory(id: string) {
  const entries = readStoredWriterDrafts();
  return findManagedWriterStory(id, entries);
}

function findManagedWriterStory(id: string, entries: unknown[]) {
  if (entries.some((entry) => isStoryEntry(entry, id) && "deleted" in entry && entry.deleted === true)) return undefined;
  const saved = parseWriterStories(entries.filter((entry) => isStoryEntry(entry, id)))[0];
  const sample = previewWriterStoryDetails.get(id);
  if (!saved) return sample;
  if (sample?.coverIsAi !== undefined && saved.cover === sample.cover && saved.coverIsAi === undefined) {
    return { ...saved, coverIsAi: sample.coverIsAi };
  }
  return saved;
}

export function readManagedPreviewProjects() {
  const entries = readStoredWriterDrafts();
  return previewWriterProjects.flatMap((project) => {
    const details = findManagedWriterStory(project.id, entries);
    if (!details) return [];
    const { title, cover, coverIsAi, description, penName, penNameId, category, bookRating, tags, secondaryCategories, mode, format, chapterTitles } = details;
    const chapters = project.chapters + (chapterTitles?.length ?? 0);
    return [{ ...project, title, cover, coverIsAi, description, penName, penNameId, category, bookRating, mode, format,
      chapters, status: project.status === "draft" && chapters > 0 ? "writing" as const : project.status,
      tags: [...new Set([mode === "fanfic" ? "แฟนฟิค" : "นิยาย", category, ...secondaryCategories, ...tags])],
    }];
  });
}

export function saveWriterDraft(draft: WriterDraft & { penName: string }, editing = false) {
  const category = draft.category.trim();
  const penName = draft.penName.trim();
  if (!penName) throw new Error("A pen name is required");
  const bookRating = readBookRating(draft.bookRating);
  if (editing && !bookRating) throw new Error("A book rating is required when editing a story");
  if (editing && !draft.cover.trim()) throw new Error("A cover is required when editing a story");
  const coverIsAi = readCoverIsAi(draft);
  if (editing && coverIsAi === undefined) throw new Error("A cover AI disclosure is required when editing a story");
  const saved = { ...draft, penName, title: draft.title.trim() || untitledWriterDraft, category, coverIsAi, bookRating, secondaryCategories: normalizeSecondaryCategories(category, draft.secondaryCategories) };
  const entries = readStoredWriterDrafts();
  if (!editing) { writeWriterDrafts([saved, ...entries]); return; }
  const existing = findManagedWriterStory(draft.id, entries);
  if (!existing) throw new Error("Writer story no longer exists");
  const content = { synopsis: existing.synopsis, chapterTitles: existing.chapterTitles, plannedChapterCount: existing.plannedChapterCount };
  const updated = existing.mode === "cartoon"
    ? { ...saved, ...content, mode: existing.mode, format: undefined }
    : { ...saved, ...content, mode: existing.mode, format: existing.format };
  replaceWriterStoryEntry(entries, updated);
}

export function saveWriterSynopsis(id: string, synopsis: ReaderBio) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const document = readWriterSynopsis(synopsis);
  if (!document) throw new Error("Invalid synopsis");
  replaceWriterStoryEntry(entries, { ...story, synopsis: document });
}

export function saveWriterChapterTitle(id: string, title: string, index?: number) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const chapterTitles = [...(story.chapterTitles ?? [])];
  const position = index ?? chapterTitles.length;
  if (!title.trim() || !Number.isInteger(position) || position < 0 || (index !== undefined && position >= chapterTitles.length)) {
    throw new Error("Invalid chapter title or position");
  }
  chapterTitles[position] = title.trim();
  replaceWriterStoryEntry(entries, { ...story, chapterTitles });
}

export function saveWriterPlannedChapterCount(id: string, plannedChapterCount?: number) {
  if (plannedChapterCount !== undefined && !isPlannedChapterCount(plannedChapterCount)) {
    throw new Error("Invalid planned chapter count");
  }
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  replaceWriterStoryEntry(entries, { ...story, plannedChapterCount });
}

function readCoverIsAi({ cover, coverIsAi }: { cover: string; coverIsAi?: unknown }) {
  return cover && typeof coverIsAi === "boolean" ? coverIsAi : undefined;
}

export function assignWriterDraftPenName(draftId: string, writer: { id: string; name: string }) {
  const entries = readStoredWriterDrafts();
  const draft = findManagedWriterStory(draftId, entries);
  if (!draft) throw new Error("Writer draft no longer exists");
  replaceWriterStoryEntry(entries, { ...draft, penNameId: writer.id, penName: writer.name });
}

function readStoredWriterDrafts(): unknown[] {
  const saved: unknown = JSON.parse(localStorage.getItem(writerDraftsKey) || "[]");
  return Array.isArray(saved) ? saved : [];
}

export function deleteWriterDraft(id: string) {
  const drafts = readStoredWriterDrafts();
  if (previewWriterStoryDetails.has(id)) { replaceWriterStoryEntry(drafts, { id, deleted: true }); return; }
  const remaining = drafts.filter((item) => !isStoryEntry(item, id));
  if (remaining.length !== drafts.length) writeWriterDrafts(remaining);
}

function isStoryEntry(entry: unknown, id: string): entry is { id: string } {
  return !!entry && typeof entry === "object" && "id" in entry && entry.id === id;
}

function replaceWriterStoryEntry<T extends { id: string }>(entries: unknown[], updated: T) {
  const index = entries.findIndex((entry) => isStoryEntry(entry, updated.id));
  if (index < 0) { writeWriterDrafts([...entries, updated]); return; }
  writeWriterDrafts(entries.flatMap((entry, i) => i === index ? [updated] : isStoryEntry(entry, updated.id) ? [] : [entry]));
}

function writeWriterDrafts(drafts: unknown[]) {
  localStorage.setItem(writerDraftsKey, JSON.stringify(drafts));
  window.dispatchEvent(new Event("arnspace-writer-drafts-change"));
}

export function subscribeWriterDrafts(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === writerDraftsKey) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener("arnspace-writer-drafts-change", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("arnspace-writer-drafts-change", onChange);
  };
}

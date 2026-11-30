import { normalizeSecondaryCategories } from "@/data/storyCategories";
import { readBookRating, type BookRating } from "@/data/bookRatings";
import { previewWriterProjects, previewWriterStoryDetails } from "@/data/writer-projects";
import type { ReaderBio } from "@/data/reader-preferences";
import { readWriterSynopsis } from "@/data/writer-synopsis";
import { cleanPlanningValues, compareSceneOrder, isCharacterRelationship, isPlanningBoard, readPlanningEntries, type PlanningEntry, type PlanningTool } from "@/data/writer-planning";
import { previewWriterPlanning } from "@/data/writer-planning-preview";
import { readWriterChatMessages, type WriterChatMessage } from "@/data/writer-chat";

export const writerDraftsKey = "arnspace-writer-drafts";
export const untitledWriterDraft = "เรื่องยังไม่มีชื่อ";
export const maxWriterCharacterNameLength = 100;

export type WriterCharacter = { id: string; name: string; image?: string; role?: string; goal?: string; background?: string };

export type WriterChapterDraft = { title: string; content: string; messages?: WriterChatMessage[] };
type WriterChapterDrafts = Partial<Record<number, WriterChapterDraft>>;

type WriterDraftFields = {
  id: string;
  title: string;
  penName?: string;
  penNameId?: string;
  description: string;
  synopsis?: string | ReaderBio;
  characters?: WriterCharacter[];
  planningEntries?: PlanningEntry[];
  planningInitialized?: true | 2;
  chapterDrafts?: WriterChapterDrafts;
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

type StoredWriterDraft = Omit<WriterDraftFields, "synopsis" | "characters" | "planningEntries" | "planningInitialized" | "chapterDrafts" | "plannedChapterCount" | "secondaryCategories" | "bookRating" | "coverIsAi" | "allowScreenshots" | "allowReaderComments"> & {
  synopsis?: unknown;
  characters?: unknown;
  planningEntries?: unknown;
  planningInitialized?: unknown;
  chapterTitles?: unknown;
  chapterDrafts?: unknown;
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

function readWriterCharacterImage(value: unknown) {
  if (typeof value !== "string") return undefined;
  if (/^data:image\/(?:webp|png|jpeg);base64,[a-z\d+/]+=*$/i.test(value)) return value;
  return /^\/images\/writer-characters\/[a-z\d-]+\.webp$/.test(value) ? value : undefined;
}

function readWriterCharacters(value: unknown): WriterCharacter[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    if (!item || typeof item !== "object" || !("id" in item) || !("name" in item)) return [];
    if (typeof item.id !== "string" || typeof item.name !== "string" || !item.id || !item.name.trim()) return [];
    const character = item as Partial<WriterCharacter>;
    return [{ id: item.id, name: item.name.trim(), image: readWriterCharacterImage(character.image),
      role: readCharacterNote(character.role, 150), goal: readCharacterNote(character.goal, 500), background: readCharacterNote(character.background, 2000) }];
  });
}

function readCharacterNote(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) || undefined : undefined;
}

function getPreviewChapterCount(id: string) {
  return previewWriterProjects.find((project) => project.id === id)?.chapters ?? 0;
}

function readChapterDrafts(value: unknown, legacyTitles: unknown, previewCount: number) {
  const chapters: WriterChapterDrafts = {};
  if (Array.isArray(legacyTitles)) {
    const titles = legacyTitles.filter((title): title is string => typeof title === "string" && Boolean(title.trim()));
    titles.forEach((title, index) => { chapters[previewCount + index + 1] = { title, content: "" }; });
  }
  if (value && typeof value === "object") {
    for (const [key, draft] of Object.entries(value)) {
      const number = Number(key);
      if (!isPlannedChapterCount(number) || !draft || typeof draft !== "object") continue;
      if (typeof draft.title !== "string" || typeof draft.content !== "string") continue;
      const messages = readWriterChatMessages(draft.messages);
      if (draft.title.trim() || draft.content.trim() || messages?.length) {
        chapters[number] = { title: draft.title, content: draft.content, messages };
      }
    }
  }
  return chapters;
}

export function getWriterChapterPlan(story: WriterDraft, previewCount: number) {
  const minimum = Object.keys(story.chapterDrafts ?? {}).reduce((last, key) => Math.max(last, Number(key)), previewCount);
  return { minimum, count: Math.max(minimum, story.plannedChapterCount ?? 0) };
}

export function countWrittenWriterChapters(story: WriterDraft, previewCount: number) {
  const addedChapters = Object.keys(story.chapterDrafts ?? {}).filter((number) => Number(number) > previewCount);
  return previewCount + addedChapters.length;
}

function parseWriterStories(entries: unknown[]): WriterDraft[] {
  return entries
    .filter((item): item is StoredWriterDraft => {
      if (!item || typeof item !== "object") return false;
      const draft = item as Partial<StoredWriterDraft>;
      return typeof draft.id === "string" && typeof draft.title === "string" && typeof draft.description === "string" && typeof draft.cover === "string" && typeof draft.category === "string" && Array.isArray(draft.tags) && draft.tags.every((tag: unknown) => typeof tag === "string") && typeof draft.createdAt === "string";
    })
    .flatMap(({ mode: storedMode, format, chapterTitles, chapterDrafts, ...draft }): WriterDraft[] => {
      const mode = storedMode ?? "novel";
      const category = draft.category.trim() || (storedMode === undefined ? "อื่น ๆ" : "");
      const fields: WriterDraftFields = { ...draft, category, coverIsAi: readCoverIsAi(draft), bookRating: readBookRating(draft.bookRating), secondaryCategories: normalizeSecondaryCategories(category, draft.secondaryCategories),
        synopsis: typeof draft.synopsis === "string" ? draft.synopsis : readWriterSynopsis(draft.synopsis),
        characters: readWriterCharacters(draft.characters),
        planningEntries: readPlanningEntries(draft.planningEntries),
        planningInitialized: draft.planningInitialized === true || draft.planningInitialized === 2 ? draft.planningInitialized : undefined,
        chapterDrafts: readChapterDrafts(chapterDrafts, chapterTitles, getPreviewChapterCount(draft.id)),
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
  if (!sample) return saved;
  const story = saved && saved.mode !== "cartoon" && sample.format === "chat" ? { ...saved, format: sample.format } : saved ?? sample;
  const coverIsAi = story.coverIsAi ?? (story.cover === sample.cover ? sample.coverIsAi : undefined);
  return { ...story, coverIsAi, ...mergePreviewPlanning(story) };
}

function mergePreviewPlanning(story: WriterDraft) {
  const preview = previewWriterPlanning[story.id];
  // Saved lists include deletions. Older workspaces only receive entries for the new tools.
  if (!preview || story.planningInitialized === 2) return {};

  const characters = [...(story.characters ?? [])];
  const characterIds = new Map<string, string>();
  for (const sample of story.planningInitialized ? [] : preview.characters) {
    const idIndex = characters.findIndex(({ id }) => id === sample.id);
    const existingIndex = idIndex >= 0 ? idIndex : characters.findIndex(({ name }) => name === sample.name);
    const existing = characters[existingIndex];
    characterIds.set(sample.id, existing?.id ?? sample.id);
    if (!existing) characters.push(sample);
    else if (!existing.image && sample.image) characters[existingIndex] = { ...existing, image: sample.image };
  }

  const planningEntries = [...(story.planningEntries ?? [])];
  for (const sample of preview.planningEntries) {
    if (story.planningInitialized && !isPlanningBoard(sample.tool)) continue;
    if (planningEntries.some(({ id }) => id === sample.id)) continue;
    if (sample.tool === "relationships") {
      const from = characterIds.get(sample.values.from);
      const to = characterIds.get(sample.values.to);
      if (from && to && from !== to) planningEntries.push({ ...sample, values: { ...sample.values, from, to } });
    } else {
      planningEntries.push(sample);
    }
  }
  return { characters, planningEntries };
}

export function readManagedPreviewProjects() {
  const entries = readStoredWriterDrafts();
  return previewWriterProjects.flatMap((project) => {
    const details = findManagedWriterStory(project.id, entries);
    if (!details) return [];
    const { title, cover, coverIsAi, description, penName, penNameId, category, bookRating, tags, secondaryCategories, mode, format } = details;
    const chapters = countWrittenWriterChapters(details, project.chapters);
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
  const content = {
    synopsis: existing.synopsis, characters: existing.characters, planningEntries: existing.planningEntries, planningInitialized: existing.planningInitialized,
    chapterDrafts: existing.chapterDrafts, plannedChapterCount: existing.plannedChapterCount,
  };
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

export function saveWriterCharacter(storyId: string, character: Omit<WriterCharacter, "id">, characterId?: string) {
  const name = character.name.trim();
  const image = readWriterCharacterImage(character.image);
  if (!name || name.length > maxWriterCharacterNameLength || (character.image && !image)) throw new Error("Invalid character");
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const characters = story.characters ?? [];
  if (characterId && !characters.some(({ id }) => id === characterId)) throw new Error("Writer character no longer exists");
  const [updated] = readWriterCharacters([{ ...character, id: characterId ?? crypto.randomUUID(), name, image }]);
  replaceWriterStoryEntry(entries, {
    ...story,
    planningInitialized: 2,
    characters: characterId ? characters.map((item) => item.id === characterId ? updated : item) : [...characters, updated],
  });
}

export function deleteWriterCharacter(storyId: string, characterId: string) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  replaceWriterStoryEntry(entries, {
    ...story,
    planningInitialized: 2,
    characters: (story.characters ?? []).filter(({ id }) => id !== characterId),
    planningEntries: (story.planningEntries ?? []).filter((entry) => !isCharacterRelationship(entry, characterId)),
  });
}

export function saveWriterPlanningEntry(storyId: string, tool: PlanningTool, values: Record<string, string>, entryId?: string) {
  const cleaned = cleanPlanningValues(tool, values);
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  const existing = story.planningEntries ?? [];
  if (entryId && !existing.some((item) => item.id === entryId && item.tool === tool)) throw new Error("ไม่พบรายการนี้");
  if (tool === "relationships" && ![cleaned.from, cleaned.to].every((id) => story.characters?.some((character) => character.id === id))) {
    throw new Error("กรุณาเลือกตัวละครจากคลังตัวละคร");
  }
  const updated = { id: entryId ?? crypto.randomUUID(), tool, values: cleaned };
  const planningEntries = entryId ? existing.map((item) => item.id === entryId ? updated : item) : [...existing, updated];
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: 2, planningEntries });
}

export function deleteWriterPlanningEntry(storyId: string, tool: PlanningTool, entryId: string) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  const planningEntries = (story.planningEntries ?? []).filter((entry) => entry.id !== entryId || entry.tool !== tool);
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: 2, planningEntries });
}

export function moveWriterScene(storyId: string, sourceId: string, targetId: string) {
  if (sourceId === targetId) return;
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  const planningEntries = story.planningEntries ?? [];
  const source = planningEntries.find(({ id, tool }) => id === sourceId && tool === "scenes");
  if (!source) throw new Error("ไม่พบฉากนี้");
  const scenes = planningEntries.filter(({ tool, values }) => tool === "scenes" && values.chapter === source.values.chapter).sort(compareSceneOrder);
  const targetIndex = scenes.findIndex(({ id }) => id === targetId);
  if (targetIndex < 0) throw new Error("ย้ายฉากได้ภายในตอนเดียวกัน");
  scenes.splice(scenes.findIndex(({ id }) => id === sourceId), 1);
  scenes.splice(targetIndex, 0, source);
  const orderById = new Map(scenes.map(({ id }, index) => [id, String(index + 1)]));
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: 2, planningEntries: planningEntries.map((entry) => {
    const order = orderById.get(entry.id);
    return order ? { ...entry, values: { ...entry.values, order } } : entry;
  }) });
}

export function saveWriterChapterDraft(id: string, number: number, draft: WriterChapterDraft) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const preview = previewWriterProjects.find((project) => project.id === id);
  const { count } = getWriterChapterPlan(story, preview?.chapters ?? 0);
  const isPublished = number <= (preview?.published ?? 0);
  const title = draft.title.trim();
  const messages = story.format === "chat" ? readWriterChatMessages(draft.messages) : undefined;
  if (messages && messages.length !== draft.messages?.length) throw new Error("Invalid chat message");
  if (!isPlannedChapterCount(number) || number > count || (!title && (isPublished || (!draft.content.trim() && !messages?.length)))) {
    throw new Error("Invalid chapter draft or number");
  }
  replaceWriterStoryEntry(entries, { ...story, plannedChapterCount: count, chapterDrafts: {
    ...story.chapterDrafts,
    [number]: { title, content: draft.content, messages },
  } });
}

export function saveWriterPlannedChapterCount(id: string, plannedChapterCount?: number) {
  if (plannedChapterCount !== undefined && !isPlannedChapterCount(plannedChapterCount)) {
    throw new Error("Invalid planned chapter count");
  }
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const { minimum } = getWriterChapterPlan(story, getPreviewChapterCount(id));
  if ((plannedChapterCount ?? 0) < minimum) throw new Error("Planned chapter count is below existing chapters");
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

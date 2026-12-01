import { normalizeSecondaryCategories } from "@/data/storyCategories";
import { readBookRating, type BookRating } from "@/data/bookRatings";
import { previewWriterProjects, previewWriterStoryDetails, starsFanficTitle, starsPreviewTitle } from "@/data/writer-projects";
import { fanficTitleHelp, hasFanficSource, restoreFanficTitle } from "@/data/writer-fanfic-title";
import type { ReaderBio } from "@/data/reader-preferences";
import { readWriterSynopsis } from "@/data/writer-synopsis";
import { cleanPlanningValues, compareSceneOrder, isCharacterRelationship, isPlanningBoard, readPlanningEntries, type PlanningEntry, type PlanningTool } from "@/data/writer-planning";
import { legacyRainPlanning, legacySkyPlanning, lemonDemoPlanningAdditions, previewWriterPlanning } from "@/data/writer-planning-preview";
import { readWriterChatMessages, readWriterChatTheme, readWriterChatViewer, type WriterChatMessage, type WriterChatTheme } from "@/data/writer-chat";
import { chapterPublicationStatus, countPublishedChapters, type ChapterPublications } from "@/data/writer-chapter-publications";
import { lemonPreviewChapters } from "@/data/writer-lemon-chapters";
import { moonPreviewChapters } from "@/data/writer-moon-chapters";
import { readWriterComicPages, type WriterComicPage } from "@/data/writer-comic-pages";
import { readWriterProseBlocks, type WriterProseBlock } from "@/data/writer-prose";

export const writerDraftsKey = "arnspace-writer-drafts";
const lemonDemoRevision = 1;
export const untitledWriterDraft = "เรื่องยังไม่มีชื่อ";
export const maxWriterCharacterNameLength = 100;

export type WriterCharacter = { id: string; name: string; image?: string; role?: string; goal?: string; background?: string; hiddenFromReaders?: boolean };

export type WriterChapterDraft = { title: string; content: string; proseBlocks?: WriterProseBlock[]; comicPages?: WriterComicPage[]; messages?: WriterChatMessage[]; chatTheme?: WriterChatTheme; chatViewer?: string; writingComplete?: boolean };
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
  planningInitialized?: true | 2 | 3 | 4;
  chapterDrafts?: WriterChapterDrafts;
  chapterPublications?: ChapterPublications;
  publicationPaused?: boolean;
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

type StoredWriterDraft = Omit<WriterDraftFields, "synopsis" | "characters" | "planningEntries" | "planningInitialized" | "chapterDrafts" | "chapterPublications" | "publicationPaused" | "plannedChapterCount" | "secondaryCategories" | "bookRating" | "coverIsAi" | "allowScreenshots" | "allowReaderComments"> & {
  synopsis?: unknown;
  characters?: unknown;
  planningEntries?: unknown;
  planningInitialized?: unknown;
  chapterTitles?: unknown;
  chapterDrafts?: unknown;
  chapterPublications?: unknown;
  publicationPaused?: unknown;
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
      role: readCharacterNote(character.role, 150), goal: readCharacterNote(character.goal, 500), background: readCharacterNote(character.background, 2000), hiddenFromReaders: character.hiddenFromReaders === true || undefined }];
  });
}

function readCharacterNote(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) || undefined : undefined;
}

function getPreviewPlannedChapterCount(id: string) {
  const preview = previewWriterProjects.find((project) => project.id === id);
  return preview?.plannedChapters ?? preview?.chapters ?? 0;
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
      const chapter = { title: draft.title, content: draft.content, proseBlocks: readWriterProseBlocks(draft.proseBlocks), comicPages: readWriterComicPages(draft.comicPages), messages, chatTheme: readWriterChatTheme(draft.chatTheme), chatViewer: readWriterChatViewer(draft.chatViewer),
        writingComplete: typeof draft.writingComplete === "boolean" ? draft.writingComplete : undefined };
      if (hasWriterChapterContent(chapter) || chapter.chatTheme || chapter.chatViewer) chapters[number] = chapter;
    }
  }
  return chapters;
}

export function hasWriterChapterContent(chapter: WriterChapterDraft | undefined) {
  return Boolean(chapter && (chapter.title.trim() || hasPublishableChapterContent(chapter, false)));
}

function readChapterPublications(value: unknown): ChapterPublications | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const publications: ChapterPublications = {};
  for (const [key, entry] of Object.entries(value)) {
    const number = Number(key);
    if (!isPlannedChapterCount(number) || !entry || typeof entry !== "object") continue;
    if (entry.at === null) publications[number] = { at: null };
    else if (typeof entry.at === "number" && Number.isSafeInteger(entry.at) && entry.at > 0 && entry.at <= 8.64e15) {
      publications[number] = { at: entry.at, chapter: readChapterDrafts({ [key]: entry.chapter }, undefined, 0)[number] };
    }
  }
  return publications;
}

export function getWriterChapterDraft(story: WriterDraft, number: number): WriterChapterDraft | undefined {
  const saved = story.chapterDrafts?.[number];
  const lemonSample = story.id === "lemon" ? lemonPreviewChapters[number - 1] : undefined;
  if (lemonSample && !saved?.messages && !saved?.content.trim()) return { ...lemonSample, ...saved, messages: lemonSample.messages, title: saved?.title || lemonSample.title };
  return saved ?? (story.id === "moon" ? moonPreviewChapters[number - 1] : undefined);
}

export function getWriterChapterPlan(story: WriterDraft, previewCount: number) {
  const releasedMinimum = Object.entries(story.chapterPublications ?? {}).reduce((last, [key, publication]) =>
    publication?.at != null ? Math.max(last, Number(key)) : last, previewCount);
  const minimum = Object.entries(story.chapterDrafts ?? {}).reduce((last, [key, chapter]) => hasWriterChapterContent(chapter) ? Math.max(last, Number(key)) : last, releasedMinimum);
  return { minimum, count: Math.max(minimum, story.plannedChapterCount ?? 0) };
}

export function countWrittenWriterChapters(story: WriterDraft, previewCount: number) {
  const addedChapters = Object.entries(story.chapterDrafts ?? {}).filter(([number, chapter]) => Number(number) > previewCount && hasWriterChapterContent(chapter));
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
      const mode = draft.id === "sky" ? "cartoon" : storedMode ?? "novel";
      const category = draft.category.trim() || (storedMode === undefined ? "อื่น ๆ" : "");
      const fields: WriterDraftFields = { ...draft, category, coverIsAi: readCoverIsAi(draft), bookRating: readBookRating(draft.bookRating), secondaryCategories: normalizeSecondaryCategories(category, draft.secondaryCategories),
        synopsis: typeof draft.synopsis === "string" ? draft.synopsis : readWriterSynopsis(draft.synopsis),
        characters: readWriterCharacters(draft.characters),
        planningEntries: readPlanningEntries(draft.planningEntries),
        planningInitialized: draft.planningInitialized === true || draft.planningInitialized === 2 ||
          draft.planningInitialized === 3 || draft.planningInitialized === 4 ? draft.planningInitialized : undefined,
        chapterDrafts: readChapterDrafts(chapterDrafts, chapterTitles, draft.id === "sky" ? 0 : getPreviewPlannedChapterCount(draft.id)),
        chapterPublications: readChapterPublications(draft.chapterPublications),
        publicationPaused: draft.publicationPaused === true || undefined,
        plannedChapterCount: isPlannedChapterCount(draft.plannedChapterCount) ? draft.plannedChapterCount : undefined,
        allowScreenshots: draft.allowScreenshots !== false,
        allowReaderComments: draft.allowReaderComments !== false,
      };
      if (mode === "cartoon") return [{ ...fields, mode }];
      if ((mode === "novel" || mode === "fanfic") && (format === "prose" || format === "chat")) {
        const title = mode === "fanfic"
          ? restoreFanficTitle(draft.id === "stars" && draft.title.trim() === starsPreviewTitle ? starsFanficTitle : draft.title)
          : draft.title;
        return [{ ...fields, title, mode, format }];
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

export function readPausedWriterProjectIds() {
  return new Set(readStoredWriterDrafts().flatMap((entry) => {
    if (!entry || typeof entry !== "object" || !("id" in entry) || typeof entry.id !== "string") return [];
    return "publicationPaused" in entry && entry.publicationPaused === true ? [entry.id] : [];
  }));
}

function findManagedWriterStory(id: string, entries: unknown[]) {
  if (entries.some((entry) => isStoryEntry(entry, id) && "deleted" in entry && entry.deleted === true)) return undefined;
  const saved = parseWriterStories(entries.filter((entry) => isStoryEntry(entry, id)))[0];
  const sample = previewWriterStoryDetails.get(id);
  if (!sample) return saved;
  const story = saved && saved.mode !== "cartoon" && sample.format === "chat" ? { ...saved, format: sample.format } : saved ?? sample;
  const coverIsAi = story.coverIsAi ?? (story.cover === sample.cover ? sample.coverIsAi : undefined);
  const chapterDrafts = sample.chapterDrafts ? { ...sample.chapterDrafts, ...story.chapterDrafts } : story.chapterDrafts;
  return { ...story, chapterDrafts, synopsis: story.synopsis ?? sample.synopsis, coverIsAi, ...mergePreviewPlanning(story) };
}

function mergePreviewPlanning(story: WriterDraft) {
  const preview = previewWriterPlanning[story.id];
  if (!preview || story.planningInitialized === 4) return {};
  if (story.id === "sky" || story.id === "rain") return mergeExpandedPlanning(story, preview, story.id === "rain" ? legacyRainPlanning : legacySkyPlanning);
  const isLemon = story.id === "lemon";
  if (story.planningInitialized === 3 || (story.planningInitialized === 2 && !isLemon)) return {};

  const characters = [...(story.characters ?? [])];
  const characterIds = new Map<string, string>();
  const characterSamples = !story.planningInitialized || isLemon ? preview.characters : [];
  for (const sample of characterSamples) {
    const idIndex = characters.findIndex(({ id }) => id === sample.id);
    const existingIndex = idIndex >= 0 ? idIndex : characters.findIndex(({ name }) => name === sample.name);
    const existing = characters[existingIndex];
    if (existing) characterIds.set(sample.id, existing.id);
    if (story.planningInitialized) continue;
    if (!existing) {
      characters.push(sample);
      characterIds.set(sample.id, sample.id);
    } else if (!existing.image && sample.image) characters[existingIndex] = { ...existing, image: sample.image };
  }

  const planningEntries = [...(story.planningEntries ?? [])];
  // Existing Lemon workspaces receive just the new relationships and plot beats.
  const samples = story.planningInitialized === 2 ? lemonDemoPlanningAdditions : preview.planningEntries;
  for (const sample of samples) {
    const isLemonAddition = isLemon && lemonDemoPlanningAdditions.includes(sample);
    if (story.planningInitialized && !isLemonAddition && !isPlanningBoard(sample.tool)) continue;
    if (planningEntries.some(({ id }) => id === sample.id)) continue;
    if (sample.tool === "relationships") {
      const from = characterIds.get(sample.values.from);
      const to = characterIds.get(sample.values.to);
      if (!from || !to || from === to) continue;
      if (isLemonAddition && planningEntries.some((entry) => entry.tool === "relationships" &&
        ((entry.values.from === from && entry.values.to === to) || (entry.values.from === to && entry.values.to === from)))) continue;
      planningEntries.push({ ...sample, values: { ...sample.values, from, to } });
    } else {
      planningEntries.push(sample);
    }
  }
  return { characters, planningEntries, planningInitialized: isLemon ? 3 as const : story.planningInitialized };
}

function mergeExpandedPlanning(story: WriterDraft, preview: typeof legacySkyPlanning, legacy: typeof legacySkyPlanning) {
  const characters = [...(story.characters ?? [])];
  const characterIds = new Map<string, string>();
  for (const sample of preview.characters) {
    const previous = legacy.characters.find(({ id }) => id === sample.id);
    const idIndex = characters.findIndex(({ id }) => id === sample.id);
    const index = idIndex < 0 ? characters.findIndex(({ name }) => name === sample.name) : idIndex;
    const existing = characters[index];
    if (existing) {
      characterIds.set(sample.id, existing.id);
      if (previous && existing.name === previous.name && existing.role === previous.role &&
        existing.goal === previous.goal && !existing.background) {
        characters[index] = { ...existing, goal: sample.goal, background: sample.background };
      }
    } else if (!previous || !story.planningInitialized) {
      characters.push(sample);
      characterIds.set(sample.id, sample.id);
    }
  }

  const planningEntries = [...(story.planningEntries ?? [])];
  for (const sample of preview.planningEntries) {
    const previous = legacy.planningEntries.find(({ id }) => id === sample.id);
    const index = planningEntries.findIndex(({ id }) => id === sample.id);
    if (index < 0 && previous && story.planningInitialized) continue;

    const values = { ...sample.values };
    const previousValues = previous ? { ...previous.values } : undefined;
    if (sample.tool === "relationships") {
      const from = characterIds.get(values.from);
      const to = characterIds.get(values.to);
      if (!from || !to || from === to) continue;
      values.from = from;
      values.to = to;
      if (previousValues) {
        previousValues.from = from;
        previousValues.to = to;
      }
    }

    const next = { ...sample, values };
    if (index < 0) {
      planningEntries.push(next);
    } else if (previousValues && planningEntries[index].tool === sample.tool &&
      Object.entries(previousValues).every(([key, value]) => planningEntries[index].values[key] === value)) {
      planningEntries[index] = next;
    }
  }
  return { characters, planningEntries, planningInitialized: 4 as const };
}

function savedPlanningVersion(story: WriterDraft) {
  return story.planningInitialized === 3 || story.planningInitialized === 4 ? story.planningInitialized : 2;
}

export function readManagedPreviewProjects() {
  const entries = readStoredWriterDrafts();
  return previewWriterProjects.flatMap((project) => {
    const details = findManagedWriterStory(project.id, entries);
    if (!details) return [];
    const { title, cover, coverIsAi, description, penName, penNameId, category, bookRating, tags, secondaryCategories, mode, format } = details;
    const chapters = countWrittenWriterChapters(details, project.chapters);
    return [{ ...project, title, cover, coverIsAi, description, penName, penNameId, category, bookRating, mode, format,
      chapters, published: countPublishedChapters(project.published, details.chapterPublications, Date.now()), status: project.status === "draft" && chapters > 0 ? "writing" as const : project.status,
      tags: [...new Set([mode === "cartoon" ? "การ์ตูน" : mode === "fanfic" ? "แฟนฟิค" : "นิยาย", category, ...secondaryCategories, ...tags])],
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
  const existing = editing ? findManagedWriterStory(draft.id, entries) : undefined;
  if ((existing?.mode ?? draft.mode) === "fanfic" && !hasFanficSource(saved.title)) throw new Error("A fanfic source is required");
  if (!editing) { writeWriterDrafts([saved, ...entries]); return; }
  if (!existing) throw new Error("Writer story no longer exists");
  const content = {
    synopsis: existing.synopsis, characters: existing.characters, planningEntries: existing.planningEntries, planningInitialized: existing.planningInitialized,
    chapterDrafts: existing.chapterDrafts, chapterPublications: existing.chapterPublications, publicationPaused: existing.publicationPaused, plannedChapterCount: existing.plannedChapterCount,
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

export function saveWriterCharacter(storyId: string, character: Omit<WriterCharacter, "id" | "hiddenFromReaders">, characterId?: string) {
  const name = character.name.trim();
  const image = readWriterCharacterImage(character.image);
  if (!name || name.length > maxWriterCharacterNameLength || (character.image && !image)) throw new Error("Invalid character");
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const characters = story.characters ?? [];
  const previous = characters.find(({ id }) => id === characterId);
  if (characterId && !previous) throw new Error("Writer character no longer exists");
  const [updated] = readWriterCharacters([{ ...character, id: characterId ?? crypto.randomUUID(), name, image, hiddenFromReaders: previous?.hiddenFromReaders }]);
  replaceWriterStoryEntry(entries, {
    ...story,
    planningInitialized: savedPlanningVersion(story),
    characters: characterId ? characters.map((item) => item.id === characterId ? updated : item) : [...characters, updated],
  });
}

export function setWriterCharacterHiddenFromReaders(storyId: string, characterId: string, hiddenFromReaders: boolean) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story?.characters?.some(({ id }) => id === characterId)) throw new Error("Writer character no longer exists");
  replaceWriterStoryEntry(entries, {
    ...story,
    planningInitialized: savedPlanningVersion(story),
    characters: story.characters.map((character) => character.id === characterId ? { ...character, hiddenFromReaders: hiddenFromReaders || undefined } : character),
  });
}

export function deleteWriterCharacter(storyId: string, characterId: string) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  replaceWriterStoryEntry(entries, {
    ...story,
    planningInitialized: savedPlanningVersion(story),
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
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: savedPlanningVersion(story), planningEntries });
}

export function deleteWriterPlanningEntry(storyId: string, tool: PlanningTool, entryId: string) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(storyId, entries);
  if (!story) throw new Error("ไม่พบเรื่องนี้");
  const planningEntries = (story.planningEntries ?? []).filter((entry) => entry.id !== entryId || entry.tool !== tool);
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: savedPlanningVersion(story), planningEntries });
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
  replaceWriterStoryEntry(entries, { ...story, planningInitialized: savedPlanningVersion(story), planningEntries: planningEntries.map((entry) => {
    const order = orderById.get(entry.id);
    return order ? { ...entry, values: { ...entry.values, order } } : entry;
  }) });
}

export function saveWriterChapterDraft(id: string, number: number, draft: WriterChapterDraft) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const preview = previewWriterProjects.find((project) => project.id === id);
  const { count } = getWriterChapterPlan(story, preview?.plannedChapters ?? preview?.chapters ?? 0);
  const wasPublished = number <= (preview?.published ?? 0);
  const isPublished = chapterPublicationStatus(story.chapterPublications?.[number], wasPublished, Date.now()) === "published";
  const title = draft.title.trim();
  const messages = story.format === "chat" ? readWriterChatMessages(draft.messages) : undefined;
  const comicPages = story.mode === "cartoon" ? readWriterComicPages(draft.comicPages) : undefined;
  const proseBlocks = story.format === "prose" ? readWriterProseBlocks(draft.proseBlocks) : undefined;
  const chatTheme = story.format === "chat" ? readWriterChatTheme(draft.chatTheme) : undefined;
  const chatViewer = story.format === "chat" ? readWriterChatViewer(draft.chatViewer) : undefined;
  const previousChapter = story.chapterDrafts?.[number];
  const writingComplete = draft.writingComplete ?? previousChapter?.writingComplete;
  const chapter = { title, content: draft.content, proseBlocks, comicPages, messages, chatTheme, chatViewer, writingComplete };
  const hasContent = hasWriterChapterContent(chapter);
  const hasSettings = Boolean(chatTheme || chatViewer);
  const clearsSettings = story.format === "chat" && !hasWriterChapterContent(previousChapter) && Boolean(previousChapter?.chatTheme || previousChapter?.chatViewer);
  if (messages && messages.length !== draft.messages?.length) throw new Error("Invalid chat message");
  if (comicPages && comicPages.length !== draft.comicPages?.length) throw new Error("Invalid comic page");
  if (proseBlocks && proseBlocks.length !== draft.proseBlocks?.length) throw new Error("Invalid prose block");
  if (proseBlocks && isPublished && !hasPublishableChapterContent(chapter, false)) throw new Error("Published chapter must have content");
  if (writingComplete && !isPublished && !hasPublishableChapterContent(chapter, wasPublished)) throw new Error("Finished chapter must have content");
  if (!isPlannedChapterCount(number) || number > count || (isPublished && !title) || (!hasContent && !hasSettings && !clearsSettings)) {
    throw new Error("Invalid chapter draft or number");
  }
  const chapterDrafts = { ...story.chapterDrafts };
  if (hasContent || hasSettings) chapterDrafts[number] = chapter;
  else delete chapterDrafts[number];
  const chapterPublications = proseBlocks && isPublished
    ? { ...story.chapterPublications, [number]: { at: story.chapterPublications?.[number]?.at ?? (Date.parse(previewWriterStoryDetails.get(id)?.createdAt ?? story.createdAt) || Date.now()), chapter } }
    : story.chapterPublications;
  replaceWriterStoryEntry(entries, { ...story, plannedChapterCount: count, chapterDrafts, chapterPublications });
}

function hasPublishableChapterContent(chapter: WriterChapterDraft | undefined, wasPublished: boolean) {
  return Boolean(wasPublished || chapter?.content.trim() || chapter?.proseBlocks?.length || chapter?.messages?.length || chapter?.comicPages?.length);
}

export function getReadyWriterChapterNumbers(story: WriterDraft, initiallyPublished: number, now: number) {
  const numbers = new Set([...Array.from({ length: initiallyPublished }, (_, index) => index + 1),
    ...Object.entries(story.chapterDrafts ?? {}).flatMap(([number, chapter]) => chapter?.writingComplete ? [Number(number)] : [])]);
  const ready: number[] = [];
  for (const number of numbers) {
    const wasPublished = number <= initiallyPublished;
    const chapter = getWriterChapterDraft(story, number);
    if (!(chapter?.writingComplete ?? wasPublished)) continue;
    const status = chapterPublicationStatus(story.chapterPublications?.[number], wasPublished, now);
    if (status === "unpublished" && hasPublishableChapterContent(chapter, wasPublished)) ready.push(number);
  }
  return ready.sort((a, b) => a - b);
}

export function setWriterChapterRelease(id: string, target: number | readonly number[], release: "now" | "cancel" | "withdraw" | number) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("ไม่พบเรื่องที่ต้องการจัดการ");
  if ((release === "now" || typeof release === "number") && story.mode === "fanfic" && !hasFanficSource(story.title)) {
    throw new Error(fanficTitleHelp);
  }
  const multiple = typeof target !== "number";
  if (multiple && (release === "cancel" || release === "withdraw")) throw new Error("คำสั่งนี้ใช้กับตอนเดียว");
  const numbers = typeof target === "number" ? [target] : [...new Set(target)];
  const { count } = getWriterChapterPlan(story, getPreviewPlannedChapterCount(id));
  if (!numbers.length || numbers.some((number) => !isPlannedChapterCount(number) || number > count)) {
    throw new Error("ไม่พบตอนที่ต้องการจัดการ");
  }
  const initiallyPublished = previewWriterProjects.find((project) => project.id === id)?.published ?? 0;
  const now = Date.now();
  if (typeof release === "number" && (!Number.isSafeInteger(release) || release <= now || release > 8.64e15)) {
    throw new Error("เลือกวันและเวลาหลังจากเวลาปัจจุบัน");
  }
  const chapterPublications = { ...story.chapterPublications };
  for (const number of numbers) {
    const wasPublished = number <= initiallyPublished;
    const status = chapterPublicationStatus(story.chapterPublications?.[number], wasPublished, now);
    const chapter = getWriterChapterDraft(story, number);
    const complete = chapter?.writingComplete ?? wasPublished;
    if (release === "cancel" || release === "withdraw") {
      if (release === "cancel" && status !== "scheduled") throw new Error("กำหนดการนี้เปลี่ยนไปแล้ว กรุณาตรวจสอบสถานะตอนอีกครั้ง");
      if (release === "withdraw" && status !== "published") {
        throw new Error(`ตอนที่ ${number} ไม่พร้อมให้ยุติการเผยแพร่ กรุณาตรวจสอบรายการที่เลือกอีกครั้ง`);
      }
      chapterPublications[number] = { at: null };
      continue;
    }
    if (!complete) throw new Error(`ทำเครื่องหมายว่าเขียนจบแล้วในตอนที่ ${number} ก่อนเผยแพร่`);
    if (!hasPublishableChapterContent(chapter, wasPublished)) throw new Error(`เพิ่มเนื้อหาตอนที่ ${number} ก่อนเผยแพร่`);
    if (status === "published" || (multiple && status === "scheduled")) throw new Error(`ตอนที่ ${number} มีสถานะเผยแพร่เปลี่ยนไปแล้ว กรุณาตรวจสอบรายการที่เลือกอีกครั้ง`);
    chapterPublications[number] = { at: release === "now" ? now : release, chapter };
  }
  replaceWriterStoryEntry(entries, { ...story, chapterPublications });
}

export function setWriterStoryPublicationPaused(id: string, paused: boolean) {
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("ไม่พบเรื่องที่ต้องการจัดการ");
  if (Boolean(story.publicationPaused) !== paused) replaceWriterStoryEntry(entries, { ...story, publicationPaused: paused || undefined });
}

export function saveWriterPlannedChapterCount(id: string, plannedChapterCount?: number) {
  if (plannedChapterCount !== undefined && !isPlannedChapterCount(plannedChapterCount)) {
    throw new Error("Invalid planned chapter count");
  }
  const entries = readStoredWriterDrafts();
  const story = findManagedWriterStory(id, entries);
  if (!story) throw new Error("Writer story no longer exists");
  const { minimum } = getWriterChapterPlan(story, getPreviewPlannedChapterCount(id));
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
  if (!Array.isArray(saved)) return [];
  // Keep the old Lemon workspace recoverable outside the active drafts on the next save.
  return saved.map((entry: unknown) => isStoryEntry(entry, "lemon") && (!("demoRevision" in entry) || entry.demoRevision !== lemonDemoRevision)
    ? { archivedWriterDemo: "lemon", draft: entry }
    : entry);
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
  const current = updated.id === "lemon" ? { ...updated, demoRevision: lemonDemoRevision } : updated;
  const index = entries.findIndex((entry) => isStoryEntry(entry, updated.id));
  if (index < 0) { writeWriterDrafts([...entries, current]); return; }
  writeWriterDrafts(entries.flatMap((entry, i) => i === index ? [current] : isStoryEntry(entry, updated.id) ? [] : [entry]));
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

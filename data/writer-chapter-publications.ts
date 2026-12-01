import type { WriterChapterDraft } from "./writer-drafts";

export type ChapterPublication = { at: number; chapter?: WriterChapterDraft } | { at: null };
export type ChapterPublications = Partial<Record<number, ChapterPublication>>;

export function chapterPublicationStatus(publication: ChapterPublication | undefined, wasPublished: boolean, now: number) {
  if (!publication) return wasPublished ? "published" : "unpublished";
  if (publication.at === null) return "unpublished";
  return publication.at <= now ? "published" : "scheduled";
}

export function countPublishedChapters(base: number, publications: ChapterPublications | undefined, now: number) {
  return Object.entries(publications ?? {}).reduce((count, [key, publication]) => {
    const wasPublished = Number(key) <= base;
    return count + Number(chapterPublicationStatus(publication, wasPublished, now) === "published") - Number(wasPublished);
  }, base);
}

export function parseChapterReleaseTime(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return NaN;
  const wallTime = Date.parse(`${date}T${time}:00Z`);
  if (!Number.isFinite(wallTime) || new Date(wallTime).toISOString().slice(0, 16) !== `${date}T${time}`) return NaN;
  return wallTime - 7 * 60 * 60 * 1000;
}

const releaseDateFormat = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });

export function formatChapterReleaseTime(at: number) {
  return releaseDateFormat.format(at);
}

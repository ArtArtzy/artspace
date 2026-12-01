"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSampleChapterTitle } from "@/data/sample-chapter-titles";
import { previewWriterProjects, writerProjectForReader, writerProjectHref } from "@/data/writer-projects";
import { getWriterChapterDraft, readManagedWriterStory, subscribeWriterDrafts, type WriterChapterDraft, type WriterDraft } from "@/data/writer-drafts";
import { writerIntroductionDocument } from "@/data/writer-synopsis";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity, type WriterIdentity } from "@/data/reader-profile";
import { writerSlug } from "./writerData";
import type { NovelDetails, NovelEpisode } from "@/data/novelDetails";
import NovelDetailPage from "./NovelDetailPage";
import StoryReaderPage from "./StoryReaderPage";
import useChapterPublicationClock from "./useChapterPublicationClock";

export default function ManagedNovelReader({ novel, projectId, requestedEpisode, scheduleBackHref, previewHref }: {
  novel: NovelDetails; projectId?: string; requestedEpisode?: number; scheduleBackHref?: string; previewHref?: string;
}) {
  const preview = projectId ? previewWriterProjects.find((item) => item.id === projectId) : writerProjectForReader(novel.catalogTitle, novel.mode);
  const storyId = projectId ?? preview?.id;
  const [snapshot, setSnapshot] = useState<{ id: string; story?: WriterDraft; writer?: WriterIdentity }>();
  const story = snapshot?.id === storyId ? snapshot?.story : undefined;
  const now = useChapterPublicationClock(story?.chapterPublications);

  useEffect(() => {
    if (!storyId) return;
    const id = storyId;
    function sync() {
      try {
        const story = readManagedWriterStory(id);
        setSnapshot({ id, story, writer: story ? findDraftWriter(story, getWriterIdentities()) : undefined });
      }
      catch { setSnapshot({ id }); }
    }
    sync();
    const unsubscribeDrafts = subscribeWriterDrafts(sync);
    const unsubscribeWriters = subscribePostingIdentity(sync);
    return () => { unsubscribeDrafts(); unsubscribeWriters(); };
  }, [storyId]);

  const query = new URLSearchParams({ title: novel.storageTitle });
  if (projectId) query.set("project", projectId);
  const path = novel.mode === "novel" ? "/read" : `/read/${novel.mode}`;
  const writerPreview = previewHref && projectId ? { href: previewHref, projectHref: writerProjectHref(projectId) } : undefined;
  if (storyId && snapshot?.id !== storyId) return <p role="status" className="p-ds-6 text-ds-body text-arn-muted">กำลังโหลดเรื่อง</p>;
  if (story?.publicationPaused && !writerPreview) {
    return (
      <main className="mx-auto grid max-w-lg justify-items-start gap-ds-4 p-ds-6" aria-labelledby="story-paused-title">
        <h1 id="story-paused-title" className="text-ds-h2">เรื่องนี้พักการเผยแพร่ชั่วคราว</h1>
        <Link href={path} className="ds-button-secondary min-h-11 px-ds-3">กลับหน้ารวมเรื่อง</Link>
      </main>
    );
  }

  const baseEpisodes = projectId || preview?.id === "sky"
    ? novel.episodes.filter(({ number }) => number <= (preview?.published ?? 0))
    : novel.episodes;
  const episodesByNumber = new Map(baseEpisodes.map((episode) => [episode.number, episode]));
  function addEpisode(number: number, date: string, chapter?: WriterChapterDraft) {
    const previous = episodesByNumber.get(number);
    const participants = (story?.characters ?? []).map(({ name, image }) => ({ name, image }));
    const messages = chapter?.messages ?? (story?.format === "chat" && chapter?.content.trim() ? [{ speaker: "", text: chapter.content }] : undefined);
    const hasMessages = Boolean(messages?.length);
    const episode: NovelEpisode = {
      ...previous, number, title: chapter?.title || previous?.title || (preview ? getSampleChapterTitle(number) : `ตอนที่ ${number}`),
      date,
      content: chapter?.content.trim() || previous?.content,
      comicPages: chapter?.comicPages ?? previous?.comicPages,
      proseBlocks: chapter?.proseBlocks ?? previous?.proseBlocks,
      chatPlayback: hasMessages && messages ? {
        messages, characters: participants, outgoing: chapter?.chatViewer ?? participants[1]?.name ?? messages.find(({ speaker }) => speaker)?.speaker, theme: chapter?.chatTheme,
      } : previous?.chatPlayback,
      locked: false, isNew: false,
    };
    episodesByNumber.set(number, episode);
  }
  for (const [key, publication] of Object.entries(story?.chapterPublications ?? {})) {
    const number = Number(key);
    if (!publication || publication.at === null || publication.at > now) {
      episodesByNumber.delete(number);
      continue;
    }
    addEpisode(number, new Date(publication.at).toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" }), publication.chapter);
  }
  if (writerPreview && story) {
    const numbers = new Set([
      ...Array.from({ length: preview?.chapters ?? 0 }, (_, index) => index + 1),
      ...Object.keys(story.chapterDrafts ?? {}).map(Number),
    ]);
    for (const number of numbers) {
      const draft = getWriterChapterDraft(story, number);
      if (!draft || (!draft.content.trim() && !draft.proseBlocks?.length && !draft.messages?.length && !draft.comicPages?.length)) continue;
      addEpisode(number, episodesByNumber.get(number)?.date ?? story.createdAt.slice(0, 10), draft);
    }
  }
  const episodes = [...episodesByNumber.values()].sort((a, b) => b.number - a.number).map((episode, index) => ({ ...episode, isNew: index === 0 }));
  const writer = story && snapshot?.writer;
  const view = {
    ...novel, episodes,
    mode: writerPreview && story ? story.mode : novel.mode,
    title: story && (projectId || story.mode === "fanfic") ? story.title : novel.title,
    image: story?.cover || novel.image,
    synopsis: story?.description ?? novel.synopsis,
    characters: story ? (story.characters ?? []).filter(({ hiddenFromReaders }) => !hiddenFromReaders).map(({ id, name, image }) => ({ id, name, image })) : novel.characters,
    ...(projectId && story ? {
      category: story.category, secondaryCategories: story.secondaryCategories, format: story.format,
      tags: novel.projectId ? [...new Set([story.category, ...story.secondaryCategories, ...story.tags].filter(Boolean))] : novel.tags,
      author: writer?.name ?? (story.penName || novel.author),
      authorAvatar: writer?.avatar ?? novel.authorAvatar,
      authorSlug: writer ? writerSlug(writer.name) : novel.authorSlug,
      bookRating: story.bookRating ?? novel.bookRating,
    } : {}),
    continueEpisode: episodes.find((episode) => episode.number === novel.continueEpisode && !episode.locked)?.number ?? episodes.findLast(({ locked }) => !locked)?.number ?? 1,
  };

  if (requestedEpisode === undefined && (!projectId || story)) {
    const writerIntroduction = story ? writerIntroductionDocument(story.synopsis) : undefined;
    return <NovelDetailPage novel={view} projectId={projectId} writerIntroduction={writerIntroduction} writerPreview={writerPreview} />;
  }
  const episode = episodes.find(({ number, locked }) => number === requestedEpisode && !locked);
  if (episode && (!projectId || story)) return <StoryReaderPage key={episode.number} novel={view} episode={episode} projectId={projectId} scheduleBackHref={scheduleBackHref} previewHref={writerPreview?.href} />;

  return (
    <main className="mx-auto grid max-w-lg justify-items-start gap-ds-4 p-ds-6">
      <h1 className="text-ds-h2">{requestedEpisode === undefined ? "ไม่พบเรื่องนี้" : "ตอนนี้ยังไม่เปิดให้อ่าน"}</h1>
      <Link href={writerPreview ? (requestedEpisode === undefined ? writerPreview.projectHref : writerPreview.href) : requestedEpisode === undefined ? path : `${path}?${query}`} className="ds-button-secondary min-h-11 px-ds-3">{requestedEpisode === undefined ? writerPreview ? "กลับหน้าจัดการเรื่อง" : "กลับหน้ารวมเรื่อง" : "กลับหน้ารายละเอียด"}</Link>
    </main>
  );
}

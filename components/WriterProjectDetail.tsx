"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { faArrowLeft, faBookOpen, faCalendarCheck, faCalendarDays, faCalendarXmark, faCheck, faEye, faFeatherPointed, faFileLines, faFloppyDisk, faImage, faListOl, faPen, faPenToSquare, faPlus, faTowerBroadcast, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { bookRatings } from "@/data/bookRatings";
import { lemonDemo } from "@/data/lemon-demo";
import { maxReaderBioLength, type ReaderBio } from "@/data/reader-preferences";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity, writerIdentities, type WriterIdentity } from "@/data/reader-profile";
import { getSampleChapterTitle } from "@/data/sample-chapter-titles";
import { countWrittenWriterChapters, getReadyWriterChapterNumbers, getWriterChapterDraft, getWriterChapterPlan, hasWriterChapterContent, readManagedWriterStory, saveWriterChapterDraft, saveWriterPlannedChapterCount, saveWriterSynopsis, subscribeWriterDrafts, type WriterChapterDraft, type WriterCharacter } from "@/data/writer-drafts";
import { chapterPublicationStatus, countPublishedChapters, formatChapterReleaseTime } from "@/data/writer-chapter-publications";
import { defaultWriterChatTheme, isWriterChatMessageReady } from "@/data/writer-chat";
import { previewWriterProjects, writerProjectReaderHref, writerProjectStatusLabels } from "@/data/writer-projects";
import { hasWriterIntroduction, writerIntroductionDocument } from "@/data/writer-synopsis";
import BookTitleIcons, { getBookTitleIconLabel } from "./BookTitleIcons";
import CompactPageHeader from "./CompactPageHeader";
import RichTextEditor, { RichTextContent } from "./RichTextEditor";
import WriterChapterChat from "./WriterChapterChat";
import WriterComicEditor from "./WriterComicEditor";
import WriterProseEditor from "./WriterProseEditor";
import { isWriterProseBlockReady, maxWriterProseBlocks } from "@/data/writer-prose";
import WriterChapterReleaseDialog, { type WriterChapterReleaseRequest } from "./WriterChapterReleaseDialog";
import useChapterPublicationClock from "./useChapterPublicationClock";
import WriterCollapsibleSection, { WriterSectionTitle } from "./WriterCollapsibleSection";
import WriterPlanningTools from "./WriterPlanningTools";
import WriterStoryPublicationDialog from "./WriterStoryPublicationDialog";
import { writerStoryFormats, writerStoryTypes } from "./writerStoryOptions";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const field = "ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const chaptersPerPage = 100;
const chapterColumns = "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(8rem,0.55fr)_9rem] xl:grid-cols-[minmax(0,1fr)_minmax(9rem,0.5fr)_11rem]";
const chapterActions = {
  edit: { label: "แก้ไข", icon: faPenToSquare, iconOnly: true, style: "ds-button-secondary" },
  resume: { label: "เขียนต่อ", icon: faFileLines, style: "ds-button-secondary bg-arn-raised text-arn-accent-soft" },
  start: { label: "เริ่มเขียน", icon: faFeatherPointed, style: "ds-button-primary" },
};

type ProjectEditor =
  | { kind: "synopsis"; value: ReaderBio }
  | { kind: "chapterPlan"; value?: number; minimum: number }
  | ({ kind: "chapter"; number: number; published: boolean } & WriterChapterDraft);

type ReleaseAction = WriterChapterReleaseRequest["action"];
type ChapterAction = { label: string; style: string; icon?: IconDefinition; iconOnly?: boolean; slashed?: boolean; onClick: () => void };

export default function WriterProjectDetail({ id }: { id: string }) {
  const [story, setStory] = useState<ReturnType<typeof readManagedWriterStory> | null>(null);
  const [writers, setWriters] = useState<WriterIdentity[]>(writerIdentities);
  const [loadError, setLoadError] = useState(false);
  const [editor, setEditor] = useState<ProjectEditor>();
  const [chapterPage, setChapterPage] = useState(0);
  const [releaseDialog, setReleaseDialog] = useState<WriterChapterReleaseRequest>();
  const [storyPublicationDialog, setStoryPublicationDialog] = useState<"pause" | "resume">();
  const [chapterNotice, setChapterNotice] = useState("");
  const chapterNoticeRef = useRef<HTMLParagraphElement>(null);
  const now = useChapterPublicationClock(story?.chapterPublications);

  useEffect(() => {
    function syncStory() {
      try {
        setStory(readManagedWriterStory(id));
        setLoadError(false);
      } catch {
        setStory(undefined);
        setLoadError(true);
      }
    }
    function syncWriters() {
      setWriters(getWriterIdentities());
    }
    syncStory();
    syncWriters();
    const unsubscribeStory = subscribeWriterDrafts(syncStory);
    const unsubscribeWriters = subscribePostingIdentity(syncWriters);
    return () => {
      unsubscribeStory();
      unsubscribeWriters();
    };
  }, [id]);

  const preview = previewWriterProjects.find((project) => project.id === id);
  const synopsis = writerIntroductionDocument(story?.synopsis);
  const hasSynopsis = hasWriterIntroduction(synopsis);
  const previewCount = preview?.chapters ?? 0;
  const initiallyPublished = preview?.published ?? 0;
  const published = countPublishedChapters(initiallyPublished, story?.chapterPublications, now);
  const readyChapters = story ? getReadyWriterChapterNumbers(story, initiallyPublished, now) : [];
  const written = story ? countWrittenWriterChapters(story, previewCount) : 0;
  const { count: total, minimum } = story ? getWriterChapterPlan(story, preview?.plannedChapters ?? previewCount) : { count: 0, minimum: 0 };
  const lastPage = Math.max(0, Math.ceil(total / chaptersPerPage) - 1);
  const page = Math.min(chapterPage, lastPage);
  const firstChapter = page * chaptersPerPage + 1;
  const lastChapter = Math.min(total, (page + 1) * chaptersPerPage);
  const status = preview && preview.status !== "draft" ? preview.status : written ? "writing" : "draft";
  const penName = story && (findDraftWriter(story, writers)?.name || story.penName || "ยังไม่ได้เลือก");
  const type = writerStoryTypes.find(({ id }) => id === story?.mode)?.title;
  const format = writerStoryFormats.find(({ id }) => id === story?.format)?.title;
  const rating = bookRatings.find(({ id }) => id === story?.bookRating);
  const titleIconLabel = story && getBookTitleIconLabel(story);
  const readerHref = id === "lemon" ? `/read?title=${encodeURIComponent(lemonDemo.title)}` : story && (published > 0 || written > 0)
    ? writerProjectReaderHref(story)
    : undefined;

  function openChapter(number: number) {
    const draft = story ? getWriterChapterDraft(story, number) : undefined;
    const wasPublished = number <= initiallyPublished;
    const isPublished = chapterPublicationStatus(story?.chapterPublications?.[number], wasPublished, now) === "published";
    const content = draft?.content ?? "";
    const proseBlocks = story?.format === "prose" && (story.id === "rain" || draft?.proseBlocks)
      ? draft?.proseBlocks ?? (content.trim() ? [{ id: `chapter-${number}-text`, kind: "text" as const, document: { text: content, images: [] } }] : [])
      : undefined;
    const messages = story?.format === "chat" ? draft?.messages ?? (content.trim() ? [{ speaker: "", text: content }] : []) : undefined;
    setEditor({ kind: "chapter", number, title: draft?.title || (wasPublished ? getSampleChapterTitle(number) : isPublished ? `ตอนที่ ${number}` : ""), content, messages, chatTheme: draft?.chatTheme,
      proseBlocks, comicPages: story?.mode === "cartoon" ? draft?.comicPages ?? [] : undefined,
      chatViewer: draft?.chatViewer, writingComplete: draft?.writingComplete ?? wasPublished, published: isPublished });
  }

  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref="/write/projects" backLabel="กลับเรื่องของฉัน" context="Writer Studio" title="จัดการเรื่อง" sticky />
      <main className="mx-auto grid max-w-[1400px] gap-ds-4 px-ds-4 pb-ds-12 pt-ds-4 md:gap-ds-6 md:px-ds-6 md:pt-ds-6">
        {!story ? (
          <section className="ds-card p-ds-6">
            <h1 className="text-ds-h2">จัดการเรื่อง</h1>
            <p className="mt-ds-2 text-ds-body text-arn-muted" role="status">
              {story === null ? "กำลังโหลดข้อมูลเรื่อง…" : loadError ? "โหลดข้อมูลเรื่องไม่สำเร็จ" : "ไม่พบเรื่องนี้"}
            </p>
          </section>
        ) : (
          <>
            <section className="ds-card grid grid-cols-[auto_minmax(0,1fr)] gap-x-ds-3 gap-y-ds-4 p-ds-4 md:grid-cols-[224px_minmax(0,1fr)] md:gap-x-ds-8 md:gap-y-ds-3 md:p-ds-8" aria-labelledby="project-title">
              <div className="relative grid aspect-[5/7] w-24 place-items-center self-start overflow-hidden rounded-ds-md border border-arn-border-strong bg-arn-surface-soft sm:w-28 md:row-span-2 md:w-full">
                {story.cover ? (
                  <Image src={story.cover} alt={`ปก ${story.title}`} fill sizes="(min-width: 768px) 224px, (min-width: 640px) 112px, 96px" className="object-cover" unoptimized={story.cover.startsWith("data:")} />
                ) : (
                  <div className="grid justify-items-center gap-ds-2 text-ds-body-sm text-arn-muted">
                    <FontAwesomeIcon icon={faImage} className="h-6 w-6" aria-hidden="true" />
                    ยังไม่มีปก
                  </div>
                )}
              </div>
              <div className="flex min-w-0 flex-col items-start justify-center gap-ds-2 md:justify-end md:gap-ds-3">
                <div className="flex flex-wrap items-center gap-ds-2 text-ds-meta">
                  <span className="ds-chip px-ds-3 text-arn-accent-soft">{writerProjectStatusLabels[status]}</span>
                  <span className="hidden text-arn-muted md:inline">ข้อมูลเรื่อง</span>
                </div>
                <h1 id="project-title" className="max-w-full break-words text-ds-h2 md:text-ds-h1" aria-label={titleIconLabel ? `${story.title} · ${titleIconLabel}` : undefined}>
                  <BookTitleIcons mode={story.mode} format={story.format} />{story.title}
                </h1>
                <p className="max-w-full break-words text-ds-body-sm text-arn-muted md:text-ds-body">นามปากกา <span className="text-arn-text">{penName}</span></p>
              </div>
              <div className="col-span-2 grid min-w-0 content-start gap-ds-3 md:col-span-1 md:col-start-2">
                <dl aria-label="รายละเอียดข้อมูลเรื่อง" className="grid w-full grid-cols-2 gap-x-ds-4 gap-y-ds-3 border-y border-arn-border py-ds-3 xl:grid-cols-3">
                  <div className="min-w-0">
                    <dt className="text-ds-meta text-arn-muted">ประเภทเรื่อง</dt>
                    <dd className="mt-ds-1 break-words text-ds-body-sm font-medium">{type}</dd>
                  </div>
                  {format && (
                    <div className="min-w-0">
                      <dt className="text-ds-meta text-arn-muted">รูปแบบการเล่าเรื่อง</dt>
                      <dd className="mt-ds-1 break-words text-ds-body-sm font-medium">{format}</dd>
                    </div>
                  )}
                  <div className={`min-w-0 ${format ? "col-span-2 xl:col-span-1" : "xl:col-span-2"}`}>
                    <dt className="text-ds-meta text-arn-muted">เรตเนื้อหา</dt>
                    <dd className="mt-ds-1 break-words text-ds-body-sm">
                      {rating ? <><span className="font-medium">{rating.id}</span> <span className="text-arn-muted">· {rating.label}</span></> : <span className="text-arn-muted">ยังไม่ระบุ</span>}
                    </dd>
                  </div>
                  <div className="min-w-0 xl:col-start-1">
                    <dt className="text-ds-meta text-arn-muted">หมวดหลัก</dt>
                    <dd className="mt-ds-1 break-words text-ds-body-sm">{story.category || <span className="text-arn-muted">ยังไม่ระบุ</span>}</dd>
                  </div>
                  <div className="min-w-0 xl:col-span-2">
                    <dt className="text-ds-meta text-arn-muted">หมวดรอง</dt>
                    <dd className="mt-ds-1 break-words text-ds-body-sm">{story.secondaryCategories.length ? story.secondaryCategories.join(" · ") : <span className="text-arn-muted">ไม่มีหมวดรอง</span>}</dd>
                  </div>
                </dl>
                <dl className="min-w-0 rounded-ds-md bg-arn-surface px-ds-3 py-ds-2 text-ds-body md:max-w-[76ch] md:rounded-none md:bg-transparent md:p-0">
                  <dt className="text-ds-meta text-arn-muted">คำโปรย</dt>
                  <dd className="mt-ds-1 whitespace-pre-wrap break-words md:mt-0">{story.description || "ยังไม่ได้ใส่คำโปรย"}</dd>
                </dl>
                <div className="mt-ds-1 flex flex-wrap gap-ds-2">
                  <Link href={`/write/new?draft=${encodeURIComponent(id)}`} className={`ds-button-primary ${button} grow basis-32 whitespace-nowrap md:grow-0 md:basis-auto`}>
                    <FontAwesomeIcon icon={faPen} className="h-4 w-4 shrink-0" aria-hidden="true" />
                    แก้ไขข้อมูลเรื่อง
                  </Link>
                  {readerHref && <Link href={readerHref} className={`ds-button-secondary ${button} grow basis-32 whitespace-nowrap md:grow-0 md:basis-auto`}>
                    <FontAwesomeIcon icon={faBookOpen} className="h-4 w-4 shrink-0" aria-hidden="true" />
                    เปิดหน้าผู้อ่าน
                  </Link>}
                </div>
              </div>
            </section>

            <WriterCollapsibleSection id="project-synopsis" title="แนะนำเรื่อง" icon={faBookOpen}>
              <div className="mt-ds-3 grid gap-ds-3 border-t border-arn-border pt-ds-3">
                <button type="button" className={`ds-button-secondary justify-self-end ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "synopsis", value: synopsis })}>
                  <FontAwesomeIcon icon={hasSynopsis ? faPen : faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
                  {hasSynopsis ? "แก้ไขเนื้อหาแนะนำเรื่อง" : "เขียนแนะนำเรื่อง"}
                </button>
                {hasSynopsis ? (
                  <div className="max-w-[76ch]"><RichTextContent value={synopsis} synopsis /></div>
                ) : <p className="text-ds-body text-arn-muted">ยังไม่ได้เขียนแนะนำเรื่อง</p>}
              </div>
            </WriterCollapsibleSection>

            <WriterPlanningTools storyId={id} characters={story.characters ?? []} entries={story.planningEntries ?? []} chapters={{ total, open: openChapter }} />

            <section className="ds-card min-w-0 p-ds-4 md:p-ds-6" aria-labelledby="project-chapters">
              <header className="flex flex-wrap items-center justify-between gap-ds-3">
                <h2 id="project-chapters" className="min-w-0">
                  <WriterSectionTitle title="ตอนทั้งหมด" icon={faListOl} />
                </h2>
                {total > 0 && (
                  <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" aria-label="แก้ไขจำนวนตอน" onClick={() => setEditor({ kind: "chapterPlan", value: total, minimum })}>
                    <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sm:hidden">จำนวนตอน</span><span className="hidden sm:inline">แก้ไขจำนวนตอน</span>
                  </button>
                )}
              </header>
              {total === 0 ? (
                <div className="mt-ds-4 grid justify-items-center gap-ds-3 rounded-ds-md border border-dashed border-arn-border-strong bg-arn-surface px-ds-4 py-ds-8 text-center">
                  <p className="text-ds-body text-arn-muted">ตั้งจำนวนตอนเพื่อเริ่มเขียน</p>
                  <button type="button" className={`ds-button-primary ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "chapterPlan", minimum })}>
                    ตั้งจำนวนตอน
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-ds-4 overflow-hidden rounded-ds-md border border-arn-border bg-arn-surface">
                    <dl aria-label="ความคืบหน้าของเรื่อง" className="grid grid-cols-2 gap-px bg-arn-border sm:grid-cols-4">
                      {[
                        { label: "ตามแผน", count: total },
                        { label: "เขียนแล้ว", count: written },
                        { label: "พร้อมเผยแพร่", count: readyChapters.length },
                        { label: "เผยแพร่แล้ว", count: published },
                      ].map(({ label, count }) => (
                        <div className="min-w-0 bg-arn-surface px-ds-3 py-ds-2 md:px-ds-4 md:py-ds-3" key={label}>
                          <dt className="text-ds-meta text-arn-muted md:text-ds-body-sm">{label}</dt>
                          <dd className="mt-ds-1 break-words text-ds-h3 tabular-nums text-arn-accent-soft md:text-ds-h2">{count.toLocaleString("th-TH")} <span className="text-ds-meta font-normal text-arn-muted">ตอน</span></dd>
                        </div>
                      ))}
                    </dl>
                    <div className="grid gap-ds-2 border-t border-arn-border p-ds-3 md:p-ds-4">
                      {story.publicationPaused && <p className="text-ds-body-sm text-arn-accent-soft" role="status">พักการเผยแพร่ทั้งเรื่องอยู่ ผู้อ่านจะเปิดเรื่องนี้ได้อีกครั้งเมื่อเปิดเผยแพร่ทั้งเรื่อง</p>}
                      <div className="grid gap-ds-2 sm:flex sm:flex-wrap" role="group" aria-label="จัดการการเผยแพร่ทั้งเรื่อง">
                        <button type="button" className={`ds-button-primary ${button} disabled:opacity-50`} aria-haspopup="dialog" disabled={!readyChapters.length}
                          onClick={() => setReleaseDialog({ action: "release", numbers: readyChapters })}>
                          <FontAwesomeIcon icon={faTowerBroadcast} aria-hidden="true" className="size-4 shrink-0" />
                          เผยแพร่ทุกตอนที่พร้อม ({readyChapters.length.toLocaleString("th-TH")})
                        </button>
                        <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog"
                          onClick={() => setStoryPublicationDialog(story.publicationPaused ? "resume" : "pause")}>
                          {story.publicationPaused ? <FontAwesomeIcon icon={faEye} aria-hidden="true" className="size-4 shrink-0" /> : <SlashedBroadcastIcon />}
                          {story.publicationPaused ? "เปิดเผยแพร่ทั้งเรื่องอีกครั้ง" : "พักการเผยแพร่ทั้งเรื่อง"}
                        </button>
                      </div>
                      {chapterNotice && <p ref={chapterNoticeRef} tabIndex={-1} role="status" className="text-ds-body-sm text-arn-accent-soft focus:outline-none">{chapterNotice}</p>}
                    </div>
                  </div>
                  <div className="mt-ds-4 rounded-ds-md border border-arn-border bg-arn-surface">
                    <div aria-hidden="true" className={`hidden gap-ds-4 rounded-t-ds-md border-b border-arn-border bg-arn-raised px-ds-4 py-ds-3 text-ds-meta text-arn-muted xl:grid ${chapterColumns}`}>
                      <span>ตอน</span>
                      <span>สถานะ</span>
                      <span className="text-right">จัดการตอน</span>
                    </div>
                    <ol role="list" start={firstChapter} className="divide-y divide-arn-border">
                      {Array.from({ length: lastChapter - firstChapter + 1 }, (_, index) => {
                        const number = firstChapter + index;
                        const draft = getWriterChapterDraft(story, number);
                        const wasPublished = number <= initiallyPublished;
                        const publication = story.chapterPublications?.[number];
                        const releaseStatus = chapterPublicationStatus(publication, wasPublished, now);
                        const isPublished = releaseStatus === "published";
                        const scheduledAt = releaseStatus === "scheduled" ? publication?.at ?? undefined : undefined;
                        const title = draft?.title || (wasPublished ? getSampleChapterTitle(number) : isPublished ? `ตอนที่ ${number}` : "");
                        const hasDraft = hasWriterChapterContent(draft);
                        const writingComplete = draft?.writingComplete ?? wasPublished;
                        const action = chapterActions[isPublished || writingComplete ? "edit" : hasDraft ? "resume" : "start"];
                        const chapterStatus = isPublished ? "เผยแพร่แล้ว" : hasDraft ? "ฉบับร่าง" : number <= previewCount ? "ยังไม่เผยแพร่" : "รอเขียน";
                        const editAction = { ...action, onClick: () => openChapter(number) };
                        const releaseAction = (label: string, action: ReleaseAction, icon: IconDefinition, style = "ds-button-secondary"): ChapterAction => ({
                          label, style, icon, iconOnly: true, onClick: () => setReleaseDialog({ number, title, action, scheduledAt }),
                        });
                        const canPublish = readyChapters.includes(number);
                        const actions = canPublish ? [releaseAction("เผยแพร่", "release", faTowerBroadcast, "ds-button-primary"), editAction] : [editAction];
                        if (isPublished) actions.push({ ...releaseAction("ยุติการเผยแพร่", "withdraw", faTowerBroadcast), slashed: true });
                        if (scheduledAt) actions.push(releaseAction("จัดการกำหนดการ", "release", faCalendarDays), releaseAction("ยกเลิกกำหนดการ", "cancel", faCalendarXmark));
                        return (
                          <li key={number} className={`grid items-center gap-x-ds-2 gap-y-ds-1 px-ds-3 py-ds-3 md:gap-x-ds-4 md:px-ds-4 ${chapterColumns}`}>
                            <div className="col-span-2 row-start-1 grid min-w-0 gap-ds-1 md:col-span-1 md:col-start-1">
                              <p className="break-words text-ds-meta tabular-nums text-arn-muted">ตอนที่ {number.toLocaleString("th-TH")}</p>
                              <p className={`min-w-0 break-words text-ds-body ${title ? "font-medium" : "text-arn-muted"}`}>{title || "ยังไม่ตั้งชื่อ"}</p>
                              {!!draft?.comicPages?.length && <p className="text-ds-meta text-arn-muted">{draft.comicPages.length} หน้า</p>}
                            </div>
                            <div className="col-start-1 row-start-2 flex min-w-0 flex-wrap gap-ds-1 md:col-start-2 md:row-start-1">
                              {!scheduledAt && (isPublished || !writingComplete) && <span className={`ds-chip px-ds-2 text-ds-meta ${isPublished ? "text-arn-accent-soft" : "text-arn-muted"}`}>{chapterStatus}</span>}
                              {!isPublished && !scheduledAt && writingComplete && <span className="ds-chip gap-ds-1 px-ds-2 text-ds-meta text-arn-accent-soft">
                                <FontAwesomeIcon icon={faCheck} className="h-3 w-3 shrink-0" aria-hidden="true" /> เขียนจบแล้ว
                              </span>}
                              {scheduledAt && <div className="grid min-w-0 gap-ds-1 text-ds-meta text-arn-muted">
                                <span className="ds-chip w-fit gap-ds-1 px-ds-2 py-ds-1 leading-tight text-arn-accent-soft">
                                  <FontAwesomeIcon icon={faCalendarCheck} className="hidden shrink-0 md:inline" aria-hidden="true" />
                                  <span className="md:hidden">ตั้งเวลาแล้ว</span><span className="hidden md:inline">ตั้งกำหนดการแล้ว</span>
                                </span>
                                <time dateTime={new Date(scheduledAt).toISOString()}>{formatChapterReleaseTime(scheduledAt)}</time>
                              </div>}
                            </div>
                            <ChapterRowActions number={number} actions={actions} />
                          </li>
                        );
                      })}
                    </ol>
                    {lastPage > 0 && <nav aria-label="หน้ารายการตอน" className="flex flex-wrap items-center justify-between gap-ds-2 border-t border-arn-border px-ds-3 py-ds-3 md:px-ds-4">
                      <p className="text-ds-body-sm text-arn-muted" aria-live="polite">ตอนที่ {firstChapter.toLocaleString("th-TH")}–{lastChapter.toLocaleString("th-TH")}</p>
                      <div className="flex flex-wrap gap-ds-2">
                        <button type="button" className={`ds-button-secondary disabled:cursor-not-allowed disabled:opacity-50 ${button}`} disabled={page === 0} onClick={() => setChapterPage(page - 1)}>ก่อนหน้า</button>
                        <button type="button" className={`ds-button-secondary disabled:cursor-not-allowed disabled:opacity-50 ${button}`} disabled={page === lastPage} onClick={() => setChapterPage(page + 1)}>ถัดไป</button>
                      </div>
                    </nav>}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>
      {story && editor && <ProjectEditDialog storyId={id} editor={editor} characters={story.characters ?? []} onClose={() => setEditor(undefined)} />}
      {releaseDialog && <WriterChapterReleaseDialog storyId={id} request={releaseDialog} storyPaused={Boolean(story?.publicationPaused)} onClose={() => setReleaseDialog(undefined)} onApplied={(message) => {
        setChapterNotice(message);
        window.requestAnimationFrame(() => chapterNoticeRef.current?.focus());
      }} />}
      {story && storyPublicationDialog && <WriterStoryPublicationDialog storyId={id} title={story.title} pause={storyPublicationDialog === "pause"}
        onClose={() => setStoryPublicationDialog(undefined)} onApplied={() => setChapterNotice(storyPublicationDialog === "pause" ? "" : "เปิดเผยแพร่ทั้งเรื่องอีกครั้งแล้ว")} />}
    </div>
  );
}

function SlashedBroadcastIcon() {
  return (
    <span aria-hidden="true" className="relative block size-4 shrink-0">
      <FontAwesomeIcon icon={faTowerBroadcast} className="block size-full" />
      <span className="absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full bg-current ring-1 ring-arn-surface" />
    </span>
  );
}

function ChapterRowActions({ number, actions }: { number: number; actions: ChapterAction[] }) {
  return (
    <div className="col-start-2 row-start-2 flex items-center justify-end gap-ds-1 md:col-start-3 md:row-start-1">
      {actions.map(({ label, style, icon, iconOnly, slashed, onClick }) => (
        <button key={label} type="button" className={`${style} ${iconOnly ? "size-11 shrink-0" : `${button} whitespace-nowrap xl:w-28`} rounded-full`} aria-haspopup="dialog"
          aria-label={`${label} ตอนที่ ${number}`} title={iconOnly ? label : undefined} onClick={onClick}>
          {slashed ? <SlashedBroadcastIcon /> : icon && (
            <FontAwesomeIcon icon={icon} aria-hidden="true" className={`size-4 shrink-0 ${iconOnly ? "block" : "hidden xl:block"}`} />
          )}
          {!iconOnly && label}
        </button>
      ))}
    </div>
  );
}

function ProjectEditDialog({ storyId, editor, characters, onClose }: { storyId: string; editor: ProjectEditor; characters: WriterCharacter[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(() => editor.kind === "synopsis" ? editor.value : undefined);
  const [messages, setMessages] = useState(() => editor.kind === "chapter" ? editor.messages : undefined);
  const [comicPages, setComicPages] = useState(() => editor.kind === "chapter" ? editor.comicPages : undefined);
  const [proseBlocks, setProseBlocks] = useState(() => editor.kind === "chapter" ? editor.proseBlocks : undefined);
  const [chatTheme, setChatTheme] = useState(() => editor.kind === "chapter" ? editor.chatTheme : undefined);
  const [chatViewer, setChatViewer] = useState(() => editor.kind === "chapter" ? editor.chatViewer : undefined);
  const [chapterTitle, setChapterTitle] = useState(() => editor.kind === "chapter" ? editor.title : "");
  const [writingComplete, setWritingComplete] = useState(() => editor.kind === "chapter" && editor.writingComplete === true);
  const [busy, setBusy] = useState(false);
  const [chatPreviewOpen, setChatPreviewOpen] = useState(false);
  const [chatItemEditing, setChatItemEditing] = useState(false);
  const [chatItemActions, setChatItemActions] = useState<HTMLDivElement | null>(null);
  const [error, setError] = useState("");
  const isSynopsis = editor.kind === "synopsis";
  const viewerChanged = editor.kind === "chapter" && chatViewer !== editor.chatViewer;
  const canSaveChatSettings = Boolean(messages && (chatTheme || chatViewer || viewerChanged));
  const unsavedChatChanges = editor.kind === "chapter" && messages && (messages !== editor.messages ||
    (chatTheme ?? defaultWriterChatTheme) !== (editor.chatTheme ?? defaultWriterChatTheme) ||
    viewerChanged || chapterTitle !== editor.title || writingComplete !== editor.writingComplete);
  const heading = chatPreviewOpen ? "ตัวอย่างสำหรับผู้อ่าน"
    : editor.kind === "synopsis" ? "แก้ไขเนื้อหาแนะนำเรื่อง"
    : editor.kind === "chapterPlan" ? "จำนวนตอนที่วางแผนไว้"
      : `${editor.published || editor.writingComplete ? "แก้ไข" : "เขียน"}ตอนที่ ${editor.number}`;
  const saveLabel = editor.kind === "synopsis" ? "บันทึกแนะนำเรื่อง"
    : editor.kind === "chapterPlan" ? "บันทึกจำนวนตอน"
      : editor.published ? (messages ? "บันทึกตอน" : "บันทึกการแก้ไข")
        : writingComplete ? "บันทึกตอน"
        : canSaveChatSettings && messages?.length === 0 && !chapterTitle.trim()
          ? (viewerChanged || chatViewer ? "บันทึกการตั้งค่าแชต" : "บันทึกธีม")
          : "บันทึกร่าง";

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>('[data-editor-focus], [contenteditable="true"], input[name="value"]')?.focus({ preventScroll: true });
    }
  }, []);

  function showChatPreview(open: boolean) {
    setChatPreviewOpen(open);
    window.requestAnimationFrame(() => {
      const element = dialog.current;
      if (!element) return;
      element.scrollTop = 0;
      element.querySelector<HTMLElement>(open ? "[data-back-to-chat-editor]" : "[data-open-chat-preview]")?.focus({ preventScroll: true });
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || chatItemEditing || chatPreviewOpen) return;
    try {
      if (editor.kind === "synopsis") {
        if (!draft) return;
        if (draft.text.length > maxReaderBioLength) {
          setError(`เนื้อหาแนะนำเรื่องต้องยาวไม่เกิน ${maxReaderBioLength.toLocaleString("en-US")} ตัวอักษร`);
          return;
        }
        saveWriterSynopsis(storyId, draft);
      } else if (editor.kind === "chapterPlan") {
        const value = String(new FormData(event.currentTarget).get("value") ?? "").trim();
        const count = value === "" ? undefined : Number(value);
        if (count !== undefined && (!Number.isSafeInteger(count) || count <= 0)) {
          setError("กรุณากรอกจำนวนเต็มตั้งแต่ 1 ตอนขึ้นไป");
          return;
        }
        if ((count ?? 0) < editor.minimum) {
          setError(`กรุณาระบุอย่างน้อย ${editor.minimum.toLocaleString("th-TH")} ตอน เพื่อเก็บตอนที่มีอยู่`);
          return;
        }
        saveWriterPlannedChapterCount(storyId, count);
      } else {
        const fields = new FormData(event.currentTarget);
        const title = String(fields.get("value") ?? "").trim();
        const content = String(fields.get("content") ?? "");
        if (editor.published && !title) {
          setError("กรุณากรอกชื่อตอน");
          return;
        }
        if (messages?.some((message) => !isWriterChatMessageReady(message))) {
          setError("กรุณากรอกข้อมูลและระบุผู้ส่งให้ครบก่อนบันทึก");
          return;
        }
        if (proseBlocks?.some((block) => block.kind === "text" && block.document.text.length > maxReaderBioLength)) {
          setError(`ข้อความช่วงเดียวกันต้องยาวไม่เกิน ${maxReaderBioLength.toLocaleString("th-TH")} ตัวอักษร`);
          return;
        }
        if (proseBlocks && proseBlocks.length > maxWriterProseBlocks) {
          setError("ตอนนี้มีสื่อแทรกเกินขีดจำกัด กรุณานำสื่อบางชิ้นออกก่อนบันทึก");
          return;
        }
        if (proseBlocks?.some((block) => !isWriterProseBlockReady(block))) {
          setError("กรุณาเติมเนื้อหาในรายการที่เพิ่มไว้ หรือเอารายการว่างออกก่อนบันทึก");
          return;
        }
        if (proseBlocks && editor.published && !proseBlocks.length) {
          setError("กรุณาเก็บเนื้อหาไว้ในตอนที่เผยแพร่แล้ว");
          return;
        }
        if (writingComplete && !editor.published && !content.trim() && !proseBlocks?.length && !messages?.length && !comicPages?.length) {
          setError("เพิ่มเนื้อหาก่อนทำเครื่องหมายว่าเขียนจบแล้ว");
          return;
        }
        if (!title && !content.trim() && !proseBlocks?.length && !messages?.length && !comicPages?.length && !canSaveChatSettings) {
          setError("กรุณากรอกชื่อตอนหรือเนื้อหาตอน");
          return;
        }
        saveWriterChapterDraft(storyId, editor.number, { title, content, proseBlocks, comicPages, messages, chatTheme: messages ? chatTheme : undefined, chatViewer: messages ? chatViewer : undefined, writingComplete });
      }
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof DOMException && error.name === "QuotaExceededError" && (messages || comicPages || proseBlocks)
        ? "พื้นที่บันทึกของเบราว์เซอร์เต็ม กรุณาลดขนาดไฟล์แล้วลองอีกครั้ง"
        : "บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="project-editor-title" onClose={onClose} onCancel={(event) => {
      if (chatPreviewOpen) {
        event.preventDefault();
        showChatPreview(false);
        return;
      }
      if (!chatItemEditing) return;
      event.preventDefault();
      chatItemActions?.querySelector<HTMLButtonElement>("[data-cancel-chat-item]")?.click();
    }}
      className={`ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overscroll-contain border-arn-border-strong text-arn-text backdrop:bg-black/65 ${proseBlocks
        ? "max-w-5xl overflow-hidden open:flex open:flex-col"
        : "overflow-y-auto"} ${messages
        ? `rounded-ds-xl p-ds-3 sm:p-ds-4 ${chatPreviewOpen ? "max-w-3xl" : "max-w-4xl"}`
        : !proseBlocks ? `p-ds-4 md:p-ds-6 ${isSynopsis || editor.kind === "chapter" ? "max-w-5xl" : "max-w-xl"}` : ""}`}>
      {chatPreviewOpen ? (
        <div className="mx-auto mb-ds-3 flex max-w-2xl flex-wrap items-center justify-between gap-ds-2">
          <button type="button" data-back-to-chat-editor className={`ds-button-secondary rounded-full ${button}`} onClick={() => showChatPreview(false)}>
            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="size-3.5" /> กลับไปแก้ไข
          </button>
          <h2 id="project-editor-title" className="text-ds-body-sm font-medium text-arn-muted">{heading}</h2>
        </div>
      ) : (
        <div className={`flex items-center justify-between gap-ds-2 ${proseBlocks ? "shrink-0 px-ds-4 pb-ds-2 pt-ds-4 md:px-ds-6" : messages ? "mb-ds-2" : "mb-ds-3"}`}>
          <h2 id="project-editor-title" tabIndex={messages ? -1 : undefined} data-editor-focus={messages ? true : undefined}
            className={`min-w-0 ${messages ? "text-ds-h3" : "text-ds-h2"} focus:outline-none`}>{heading}</h2>
          {!chatItemEditing && (
            <button type="button" aria-label="ปิด" className={`ds-button-secondary size-11 shrink-0 ${messages ? "rounded-full" : ""}`} onClick={() => dialog.current?.close()}>
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      <form onSubmit={save} className={`grid ${proseBlocks ? "min-h-0 grid-rows-[minmax(0,1fr)_auto]" : messages ? "gap-ds-2" : "gap-ds-3"}`}>
        <div className={proseBlocks ? "grid min-h-0 content-start gap-ds-3 overflow-y-auto overscroll-contain px-ds-4 pb-ds-4 pt-ds-1 md:px-ds-6" : "contents"}>
        {editor.kind === "synopsis" && draft ? (
          <RichTextEditor bio={draft} onChange={setDraft} onBusyChange={setBusy} synopsis />
        ) : editor.kind === "chapterPlan" ? (
          <>
            <label htmlFor="project-editor-value" className="text-ds-body-sm">จำนวนตอน</label>
            <input id="project-editor-value" name="value" type="number" inputMode="numeric" min={Math.max(1, editor.minimum)} step={1} required={editor.minimum > 0}
              aria-describedby="chapter-plan-help" className={`min-h-11 ${field}`} defaultValue={editor.value} />
            <p id="chapter-plan-help" className="text-ds-body-sm text-arn-muted">
              {editor.minimum > 0 ? `กำหนดได้ตั้งแต่ ${editor.minimum.toLocaleString("th-TH")} ตอน เพื่อเก็บตอนที่มีอยู่` : "ระบบจะแสดงลำดับตอนตามจำนวนที่กำหนด"}
            </p>
          </>
        ) : editor.kind === "chapter" && (
          <>
            {!chatPreviewOpen && (
              <div className={messages ? "flex min-w-0 flex-wrap items-center gap-x-ds-3 gap-y-ds-1" : "grid gap-ds-3"}>
                <label htmlFor="project-editor-value" className={messages ? "flex min-w-0 flex-1 basis-56 items-center gap-ds-2 text-ds-body-sm" : "grid gap-ds-3 text-ds-body-sm"}>
                  <span className="shrink-0">ชื่อตอน</span>
                  <input id="project-editor-value" name="value" className={`min-h-11 ${field}`} required={editor.published} maxLength={150} value={chapterTitle} onChange={(event) => setChapterTitle(event.target.value)} />
                </label>
                <label className={`flex min-h-11 flex-wrap items-center gap-x-ds-2 text-ds-body-sm ${messages ? "shrink-0" : "rounded-ds-md border border-arn-border bg-arn-surface px-ds-3 py-ds-2"}`}>
                  <input type="checkbox" checked={writingComplete} disabled={chatItemEditing} onChange={(event) => { setWritingComplete(event.target.checked); setError(""); }} className="ds-focus h-4 w-4 shrink-0 accent-arn-accent" />
                  <span>เขียนจบแล้ว</span>
                  {!messages && <span className="text-ds-meta text-arn-muted" aria-hidden="true">ใช้ติดตามความคืบหน้า</span>}
                </label>
              </div>
            )}
            {messages ? <WriterChapterChat characters={characters} messages={messages} onChange={setMessages} itemActionArea={chatItemActions}
              onItemEditingChange={(editing) => { setChatItemEditing(editing); if (editing) setError(""); }}
              chapterTitle={chapterTitle.trim() || `ตอนที่ ${editor.number}`} chatTheme={chatTheme ?? defaultWriterChatTheme} onThemeChange={setChatTheme}
              chatViewer={chatViewer} onViewerChange={setChatViewer} preview={chatPreviewOpen} onOpenPreview={() => showChatPreview(true)} /> : null}
            {comicPages && <WriterComicEditor pages={comicPages} onChange={setComicPages} onBusyChange={setBusy} />}
            {proseBlocks && <WriterProseEditor blocks={proseBlocks} onChange={setProseBlocks} onBusyChange={setBusy} />}
            {!proseBlocks && !messages && (!comicPages || editor.content.trim()) && (
              <>
                <label htmlFor="project-editor-content" className="text-ds-body-sm">เนื้อหาตอน</label>
                <textarea id="project-editor-content" name="content" rows={12} className={`resize-y ${field}`} defaultValue={editor.content} />
              </>
            )}
          </>
        )}
        {error && !chatPreviewOpen && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        </div>
        {!chatPreviewOpen && <div className={proseBlocks ? "border-t border-arn-border bg-arn-surface px-ds-4 py-ds-2 md:px-ds-6" : messages ? "sticky bottom-0 z-10 border-t border-arn-border bg-arn-surface py-ds-2" : undefined}>
          {messages && <div ref={setChatItemActions} hidden={!chatItemEditing} />}
          {!chatItemEditing && (
            <div className="flex flex-wrap items-center justify-end gap-ds-2">
              {unsavedChatChanges && <p role="status" className="mr-auto text-ds-meta text-arn-muted">มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก</p>}
              <div className="ml-auto flex flex-wrap justify-end gap-ds-2">
                <button type="button" className={`ds-button-secondary ${button} ${messages ? "rounded-full" : ""}`} onClick={() => dialog.current?.close()}>ยกเลิก</button>
                <button type="submit" disabled={busy} className={`ds-button-primary ${button} disabled:opacity-50 ${messages ? "rounded-full" : ""}`}>
                  {messages && <FontAwesomeIcon icon={faFloppyDisk} aria-hidden="true" className="size-4" />}
                  {saveLabel}
                </button>
              </div>
            </div>
          )}
        </div>}
      </form>
    </dialog>
  );
}

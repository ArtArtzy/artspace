"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { faArrowLeft, faBookOpen, faImage, faListOl, faPen, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { bookRatings } from "@/data/bookRatings";
import { lemonPreviewChapters } from "@/data/writer-lemon-chapters";
import { moonPreviewChapters } from "@/data/writer-moon-chapters";
import { maxReaderBioLength, type ReaderBio } from "@/data/reader-preferences";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity, writerIdentities, type WriterIdentity } from "@/data/reader-profile";
import { getSampleChapterTitle } from "@/data/sample-chapter-titles";
import { countWrittenWriterChapters, getWriterChapterPlan, readManagedWriterStory, saveWriterChapterDraft, saveWriterPlannedChapterCount, saveWriterSynopsis, subscribeWriterDrafts, type WriterChapterDraft, type WriterCharacter } from "@/data/writer-drafts";
import { isWriterChatMessageReady, type WriterChatMessage } from "@/data/writer-chat";
import { previewWriterProjects, previewWriterSynopses, writerProjectStatusLabels } from "@/data/writer-projects";
import BookTitleIcons, { getBookTitleIconLabel } from "./BookTitleIcons";
import CompactPageHeader from "./CompactPageHeader";
import RichTextEditor, { RichTextContent } from "./RichTextEditor";
import WriterChapterChat from "./WriterChapterChat";
import WriterPlanningTools from "./WriterPlanningTools";
import { writerStoryFormats, writerStoryTypes } from "./writerStoryOptions";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const field = "ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const chaptersPerPage = 100;
const chapterColumns = "md:grid-cols-[5rem_minmax(0,1fr)_8rem_6rem]";

type ProjectEditor =
  | { kind: "synopsis"; value: ReaderBio }
  | { kind: "chapterPlan"; value?: number; minimum: number }
  | { kind: "chapter"; number: number; title: string; content: string; messages?: WriterChatMessage[]; published: boolean };

export default function WriterProjectDetail({ id }: { id: string }) {
  const [story, setStory] = useState<ReturnType<typeof readManagedWriterStory> | null>(null);
  const [writers, setWriters] = useState<WriterIdentity[]>(writerIdentities);
  const [loadError, setLoadError] = useState(false);
  const [editor, setEditor] = useState<ProjectEditor>();
  const [chapterPage, setChapterPage] = useState(0);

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
  const savedSynopsis = story?.synopsis ?? (preview ? previewWriterSynopses[preview.id] : "");
  const synopsis = typeof savedSynopsis === "object" ? savedSynopsis : { text: savedSynopsis ?? "", images: [] };
  const hasSynopsis = Boolean(synopsis.text.trim() || synopsis.images.length);
  const previewCount = preview?.chapters ?? 0;
  const published = preview?.published ?? 0;
  const chapterDrafts = story?.chapterDrafts ?? {};
  const written = story ? countWrittenWriterChapters(story, previewCount) : 0;
  const { count: total, minimum } = story ? getWriterChapterPlan(story, previewCount) : { count: 0, minimum: 0 };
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

  function chapterAt(number: number): WriterChapterDraft | undefined {
    const saved = chapterDrafts[number];
    const lemonSample = id === "lemon" ? lemonPreviewChapters[number - 1] : undefined;
    if (lemonSample && !saved?.messages && !saved?.content.trim()) {
      return { ...lemonSample, title: saved?.title || lemonSample.title };
    }
    return saved ?? (id === "moon" ? moonPreviewChapters[number - 1] : undefined);
  }

  function openChapter(number: number) {
    const draft = chapterAt(number);
    const isPublished = number <= published;
    const content = draft?.content ?? "";
    const messages = story?.format === "chat" ? draft?.messages ?? (content.trim() ? [{ speaker: "", text: content }] : []) : undefined;
    setEditor({ kind: "chapter", number, title: draft?.title || (isPublished ? getSampleChapterTitle(number) : ""), content, messages, published: isPublished });
  }

  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref="/write/projects" backLabel="กลับเรื่องของฉัน" context="Writer Studio" title="จัดการเรื่อง" />
      <main className="mx-auto grid max-w-[1400px] gap-ds-4 px-ds-4 pb-ds-12 pt-ds-4 md:gap-ds-6 md:px-ds-6 md:pt-ds-6">
        <nav aria-label="เส้นทางหน้า">
          <Link href="/write/projects" className="inline-flex min-h-11 items-center gap-ds-2 text-ds-body-sm text-arn-muted hover:text-arn-accent">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" aria-hidden="true" />
            เรื่องของฉัน
          </Link>
        </nav>
        {!story ? (
          <section className="ds-card p-ds-6">
            <h1 className="text-ds-h2">จัดการเรื่อง</h1>
            <p className="mt-ds-2 text-ds-body text-arn-muted" role="status">
              {story === null ? "กำลังโหลดข้อมูลเรื่อง…" : loadError ? "โหลดข้อมูลเรื่องไม่สำเร็จ" : "ไม่พบเรื่องนี้"}
            </p>
          </section>
        ) : (
          <>
            <section className="ds-card grid gap-ds-4 p-ds-4 md:grid-cols-[224px_minmax(0,1fr)] md:gap-ds-8 md:p-ds-8" aria-labelledby="project-title">
              <div className="relative grid aspect-[5/7] w-28 place-items-center overflow-hidden rounded-ds-md border border-arn-border-strong bg-arn-surface-soft md:w-full">
                {story.cover ? (
                  <Image src={story.cover} alt={`ปก ${story.title}`} fill sizes="(min-width: 768px) 224px, 112px" className="object-cover" unoptimized={story.cover.startsWith("data:")} />
                ) : (
                  <div className="grid justify-items-center gap-ds-2 text-ds-body-sm text-arn-muted">
                    <FontAwesomeIcon icon={faImage} className="h-6 w-6" aria-hidden="true" />
                    ยังไม่มีปก
                  </div>
                )}
              </div>
              <div className="flex min-w-0 flex-col items-start justify-center gap-ds-3">
                <div className="flex flex-wrap items-center gap-ds-2 text-ds-meta">
                  <span className="ds-chip px-ds-3 text-arn-accent-soft">{writerProjectStatusLabels[status]}</span>
                  <span className="text-arn-muted">ข้อมูลเรื่อง</span>
                </div>
                <h1 id="project-title" className="break-words text-ds-h2 md:text-ds-h1" aria-label={titleIconLabel ? `${story.title} · ${titleIconLabel}` : undefined}>
                  <BookTitleIcons mode={story.mode} format={story.format} />{story.title}
                </h1>
                <p className="max-w-full break-words text-ds-body text-arn-muted">นามปากกา <span className="text-arn-text">{penName}</span></p>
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
                <dl className="max-w-full text-ds-body">
                  <dt className="text-ds-meta text-arn-muted">คำโปรย</dt>
                  <dd className="whitespace-pre-wrap break-words">{story.description || "ยังไม่ได้ใส่คำโปรย"}</dd>
                </dl>
                <Link href={`/write/new?draft=${encodeURIComponent(id)}`} className={`ds-button-primary mt-ds-1 ${button}`}>
                  <FontAwesomeIcon icon={faPen} className="h-4 w-4" aria-hidden="true" />
                  แก้ไขข้อมูลเรื่อง
                </Link>
              </div>
            </section>

            <section className="ds-card p-ds-4 md:p-ds-6" aria-labelledby="project-synopsis">
              <div className="flex flex-wrap items-center justify-between gap-ds-2">
                <h2 id="project-synopsis" className="flex items-center gap-ds-2 text-ds-h3">
                  <FontAwesomeIcon icon={faBookOpen} className="h-4 w-4 text-arn-accent" aria-hidden="true" />
                  เรื่องย่อ
                </h2>
                <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "synopsis", value: synopsis })}>
                  <FontAwesomeIcon icon={hasSynopsis ? faPen : faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
                  {hasSynopsis ? "แก้ไขเรื่องย่อ" : "ใส่เรื่องย่อ"}
                </button>
              </div>
              <div className="mt-ds-3 border-t border-arn-border pt-ds-4">
                {hasSynopsis ? (
                  <div className="max-w-[76ch]"><RichTextContent value={synopsis} synopsis /></div>
                ) : <p className="text-ds-body text-arn-muted">ยังไม่ได้ใส่เรื่องย่อ</p>}
              </div>
            </section>

            <WriterPlanningTools storyId={id} characters={story.characters ?? []} entries={story.planningEntries ?? []} chapters={{ total, open: openChapter }} />

            <section className="ds-card min-w-0 p-ds-4 md:p-ds-6" aria-labelledby="project-chapters">
              <header className="flex flex-wrap items-center justify-between gap-ds-3">
                <h2 id="project-chapters" className="flex items-center gap-ds-3 text-ds-h3 md:text-ds-h2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ds-md border border-arn-border bg-arn-surface text-arn-accent">
                    <FontAwesomeIcon icon={faListOl} className="h-4 w-4" aria-hidden="true" />
                  </span>
                  ตอนทั้งหมด
                </h2>
                {total > 0 && (
                  <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "chapterPlan", value: total, minimum })}>
                    <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" aria-hidden="true" />
                    แก้ไขจำนวนตอน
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
                  <dl aria-label="ความคืบหน้าของเรื่อง" className="mt-ds-4 grid grid-cols-3 divide-x divide-arn-border rounded-ds-md border border-arn-border bg-arn-surface">
                    {[
                      { label: "ตามแผน", count: total },
                      { label: "เขียนแล้ว", count: written },
                      { label: "เผยแพร่แล้ว", count: published },
                    ].map(({ label, count }) => (
                      <div className="min-w-0 px-ds-2 py-ds-3 text-center md:px-ds-4" key={label}>
                        <dt className="text-ds-body-sm text-arn-muted">{label}</dt>
                        <dd className="mt-ds-1 break-words text-ds-h3 tabular-nums md:text-ds-h2">{count.toLocaleString("th-TH")} <span className="text-ds-meta font-normal text-arn-muted">ตอน</span></dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-ds-4 rounded-ds-md border border-arn-border bg-arn-surface">
                    <div aria-hidden="true" className={`hidden gap-ds-4 rounded-t-ds-md border-b border-arn-border bg-arn-raised px-ds-4 py-ds-3 text-ds-meta text-arn-muted md:grid ${chapterColumns}`}>
                      <span>ตอนที่</span>
                      <span>ชื่อตอน</span>
                      <span>สถานะ</span>
                    </div>
                    <ol role="list" start={firstChapter} className="divide-y divide-arn-border">
                      {Array.from({ length: lastChapter - firstChapter + 1 }, (_, index) => {
                        const number = firstChapter + index;
                        const draft = chapterAt(number);
                        const isPublished = number <= published;
                        const title = draft?.title || (isPublished ? getSampleChapterTitle(number) : "");
                        const action = isPublished ? "แก้ไข" : draft ? "เขียนต่อ" : "เขียน";
                        const chapterStatus = isPublished ? "เผยแพร่แล้ว" : draft ? "ฉบับร่าง" : number <= previewCount ? "ยังไม่เผยแพร่" : "รอเขียน";
                        return (
                          <li key={number} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-ds-3 px-ds-3 py-ds-3 md:gap-ds-4 md:px-ds-4 ${chapterColumns}`}>
                            <div className="min-w-0 space-y-ds-1 md:contents md:space-y-0">
                              <p className={`${title ? "text-ds-meta text-arn-muted" : "text-ds-body font-medium"} break-words tabular-nums md:text-ds-body-sm md:font-normal md:text-arn-muted`}>
                                <span className="md:sr-only">ตอนที่ </span>{number.toLocaleString("th-TH")}
                              </p>
                              <p className={title ? "min-w-0 break-words text-ds-body font-medium" : "hidden text-ds-body-sm text-arn-muted md:block"}>{title || "ยังไม่ตั้งชื่อ"}</p>
                              <p><span className={`ds-chip px-ds-2 text-ds-meta ${isPublished ? "text-arn-accent-soft" : "text-arn-muted"}`}>{chapterStatus}</span></p>
                            </div>
                            <button type="button" className={`ds-button-secondary min-w-20 ${button}`} aria-haspopup="dialog"
                              aria-label={`${action} ตอนที่ ${number}`}
                              onClick={() => openChapter(number)}>
                              {action}
                            </button>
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
    </div>
  );
}

function ProjectEditDialog({ storyId, editor, characters, onClose }: { storyId: string; editor: ProjectEditor; characters: WriterCharacter[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(() => editor.kind === "synopsis" ? editor.value : undefined);
  const [messages, setMessages] = useState(() => editor.kind === "chapter" ? editor.messages : undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isSynopsis = editor.kind === "synopsis";
  const heading = editor.kind === "synopsis" ? "แก้ไขเรื่องย่อ"
    : editor.kind === "chapterPlan" ? "จำนวนตอนที่วางแผนไว้"
      : `${editor.published ? "แก้ไข" : "เขียน"}ตอนที่ ${editor.number}`;
  const saveLabel = editor.kind === "synopsis" ? "บันทึกเรื่องย่อ"
    : editor.kind === "chapterPlan" ? "บันทึกจำนวนตอน"
      : editor.published ? "บันทึกการแก้ไข" : "บันทึกร่าง";

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>('[data-editor-focus], [contenteditable="true"], input[name="value"]')?.focus({ preventScroll: true });
    }
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    try {
      if (editor.kind === "synopsis") {
        if (!draft) return;
        if (draft.text.length > maxReaderBioLength) {
          setError(`เรื่องย่อต้องยาวไม่เกิน ${maxReaderBioLength.toLocaleString("en-US")} ตัวอักษร`);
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
        if (!title && !content.trim() && !messages?.length) {
          setError("กรุณากรอกชื่อตอนหรือเนื้อหาตอน");
          return;
        }
        saveWriterChapterDraft(storyId, editor.number, { title, content, messages });
      }
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof DOMException && error.name === "QuotaExceededError" && messages
        ? "พื้นที่บันทึกของเบราว์เซอร์เต็ม กรุณาลดจำนวนรูปหรือข้อความเสียงแล้วลองอีกครั้ง"
        : "บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="project-editor-title" onClose={onClose}
      className={`ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6 ${isSynopsis || editor.kind === "chapter" ? "max-w-5xl" : "max-w-xl"}`}>
      <div className="mb-ds-3 flex items-center justify-between gap-ds-2">
        <h2 id="project-editor-title" tabIndex={messages ? -1 : undefined} data-editor-focus={messages ? true : undefined} className="text-ds-h2">{heading}</h2>
        <button type="button" aria-label="ปิด" className="ds-button-secondary h-11 w-11 shrink-0" onClick={() => dialog.current?.close()}>
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <form onSubmit={save} className="grid gap-ds-3">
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
            <label htmlFor="project-editor-value" className="text-ds-body-sm">ชื่อตอน</label>
            <input id="project-editor-value" name="value" className={`min-h-11 ${field}`} required={editor.published} maxLength={150} defaultValue={editor.title} />
            {messages ? <WriterChapterChat characters={characters} messages={messages} onChange={setMessages} onBusyChange={setBusy} useLemonSticker={storyId === "lemon"} /> : (
              <>
                <label htmlFor="project-editor-content" className="text-ds-body-sm">เนื้อหาตอน</label>
                <textarea id="project-editor-content" name="content" rows={12} className={`resize-y ${field}`} defaultValue={editor.content} />
              </>
            )}
          </>
        )}
        {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-ds-2">
          <button type="button" className={`ds-button-secondary ${button}`} onClick={() => dialog.current?.close()}>ยกเลิก</button>
          <button type="submit" disabled={busy} className={`ds-button-primary ${button} disabled:opacity-50`}>{saveLabel}</button>
        </div>
      </form>
    </dialog>
  );
}

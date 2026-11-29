"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { faArrowLeft, faBookOpen, faImage, faListOl, faPen, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { bookRatings } from "@/data/bookRatings";
import { maxReaderBioLength, type ReaderBio } from "@/data/reader-preferences";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity, writerIdentities, type WriterIdentity } from "@/data/reader-profile";
import { readManagedWriterStory, saveWriterChapterTitle, saveWriterPlannedChapterCount, saveWriterSynopsis, subscribeWriterDrafts } from "@/data/writer-drafts";
import { previewWriterProjects, previewWriterSynopses, writerProjectStatusLabels } from "@/data/writer-projects";
import BookTitleIcons, { getBookTitleIconLabel } from "./BookTitleIcons";
import CompactPageHeader from "./CompactPageHeader";
import RichTextEditor, { RichTextContent } from "./RichTextEditor";
import { writerStoryFormats, writerStoryTypes } from "./writerStoryOptions";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const field = "ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";

type ProjectEditor =
  | { kind: "synopsis"; value: ReaderBio }
  | { kind: "chapterPlan"; value?: number }
  | { kind: "chapter"; value: string; index?: number };

export default function WriterProjectDetail({ id }: { id: string }) {
  const [story, setStory] = useState<ReturnType<typeof readManagedWriterStory> | null>(null);
  const [writers, setWriters] = useState<WriterIdentity[]>(writerIdentities);
  const [loadError, setLoadError] = useState(false);
  const [editor, setEditor] = useState<ProjectEditor>();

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
  const chapterTitles = story?.chapterTitles ?? [];
  const total = previewCount + chapterTitles.length;
  const status = preview && preview.status !== "draft" ? preview.status : total ? "writing" : "draft";
  const penName = story && (findDraftWriter(story, writers)?.name || story.penName || "ยังไม่ได้เลือก");
  const type = writerStoryTypes.find(({ id }) => id === story?.mode)?.title;
  const format = writerStoryFormats.find(({ id }) => id === story?.format)?.title;
  const rating = bookRatings.find(({ id }) => id === story?.bookRating);
  const titleIconLabel = story && getBookTitleIconLabel(story);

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

            <section className="ds-card p-ds-4 md:p-ds-6" aria-labelledby="project-chapters">
              <div className="flex flex-wrap items-center justify-between gap-ds-2">
                <div>
                  <h2 id="project-chapters" className="flex items-center gap-ds-2 text-ds-h3">
                    <FontAwesomeIcon icon={faListOl} className="h-4 w-4 text-arn-accent" aria-hidden="true" />
                    ตอนทั้งหมด <span className="ds-chip px-ds-2 text-ds-meta">{total}</span>
                  </h2>
                  {total > 0 && <p className="mt-ds-1 text-ds-body-sm text-arn-muted">เผยแพร่แล้ว {published} ตอน</p>}
                </div>
                <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "chapter", value: "" })}>
                  <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
                  เพิ่มร่างตอน
                </button>
              </div>
              <div className="mt-ds-3 flex flex-wrap items-center justify-between gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
                <dl>
                  <dt className="text-ds-body-sm text-arn-muted">จำนวนตอนที่วางแผนไว้</dt>
                  <dd className="mt-ds-1 text-ds-body font-medium">
                    {story.plannedChapterCount === undefined ? "ยังไม่กำหนด" : `${story.plannedChapterCount.toLocaleString("th-TH")} ตอน`}
                  </dd>
                </dl>
                <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" onClick={() => setEditor({ kind: "chapterPlan", value: story.plannedChapterCount })}>
                  <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" aria-hidden="true" />
                  {story.plannedChapterCount === undefined ? "ตั้งจำนวนตอน" : "แก้ไขจำนวนตอน"}
                </button>
              </div>
              {total === 0 ? (
                <p className="mt-ds-3 rounded-ds-md border border-dashed border-arn-border-strong p-ds-4 text-ds-body text-arn-muted">ยังไม่มีตอน</p>
              ) : (
                <ol className="mt-ds-3 divide-y divide-arn-border border-t border-arn-border">
                  {Array.from({ length: previewCount }, (_, index) => (
                    <li key={index + 1} className="flex min-h-14 flex-wrap items-center justify-between gap-ds-2 px-ds-2 py-ds-2 text-ds-body-sm">
                      <span>ตอนที่ {index + 1}</span>
                      <span className={`ds-chip px-ds-2 text-ds-meta ${index < published ? "text-arn-accent-soft" : "text-arn-muted"}`}>
                        {index < published ? "เผยแพร่แล้ว" : "ยังไม่เผยแพร่"}
                      </span>
                    </li>
                  ))}
                  {chapterTitles.map((title, index) => (
                    <li key={previewCount + index + 1} className="flex min-h-14 flex-wrap items-center justify-between gap-x-ds-4 gap-y-ds-2 px-ds-2 py-ds-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-ds-meta text-arn-muted">ตอนที่ {previewCount + index + 1} · ฉบับร่าง</p>
                        <p className="break-words text-ds-body">{title}</p>
                      </div>
                      <button type="button" className={`ds-button-secondary ${button}`} aria-haspopup="dialog" aria-label={`แก้ชื่อ ตอนที่ ${previewCount + index + 1}`} onClick={() => setEditor({ kind: "chapter", value: title, index })}>แก้ชื่อ</button>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}
      </main>
      {story && editor && <ProjectEditDialog storyId={id} editor={editor} onClose={() => setEditor(undefined)} />}
    </div>
  );
}

function ProjectEditDialog({ storyId, editor, onClose }: { storyId: string; editor: ProjectEditor; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(() => editor.kind === "synopsis" ? editor.value : undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isSynopsis = editor.kind === "synopsis";
  const heading = editor.kind === "synopsis" ? "แก้ไขเรื่องย่อ"
    : editor.kind === "chapterPlan" ? "จำนวนตอนที่วางแผนไว้"
      : editor.index === undefined ? "เพิ่มร่างตอน" : "แก้ชื่อตอน";
  const saveLabel = editor.kind === "synopsis" ? "บันทึกเรื่องย่อ"
    : editor.kind === "chapterPlan" ? "บันทึกจำนวนตอน"
      : editor.index === undefined ? "เพิ่มร่างตอน" : "บันทึกชื่อตอน";

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>('[contenteditable="true"], input[name="value"]')?.focus({ preventScroll: true });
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
        saveWriterPlannedChapterCount(storyId, count);
      } else {
        const value = String(new FormData(event.currentTarget).get("value") ?? "").trim();
        if (!value) {
          setError("กรุณากรอกชื่อตอน");
          return;
        }
        saveWriterChapterTitle(storyId, value, editor.index);
      }
      dialog.current?.close();
    } catch {
      setError("บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="project-editor-title" onClose={onClose}
      className={`ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6 ${isSynopsis ? "max-w-5xl" : "max-w-xl"}`}>
      <div className="mb-ds-3 flex items-center justify-between gap-ds-2">
        <h2 id="project-editor-title" className="text-ds-h2">{heading}</h2>
        <button type="button" aria-label="ปิด" className="ds-button-secondary h-11 w-11 shrink-0" onClick={() => dialog.current?.close()}>
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <form onSubmit={save} className="grid gap-ds-3">
        {editor.kind === "synopsis" && draft ? (
          <RichTextEditor bio={draft} onChange={setDraft} onBusyChange={setBusy} synopsis />
        ) : editor.kind === "chapterPlan" ? (
          <>
            <label htmlFor="project-editor-value" className="text-ds-body-sm">จำนวนตอนโดยประมาณ</label>
            <input id="project-editor-value" name="value" type="number" inputMode="numeric" min={1} step={1}
              aria-describedby="chapter-plan-help" className={`min-h-11 ${field}`} defaultValue={editor.value} />
            <p id="chapter-plan-help" className="text-ds-body-sm text-arn-muted">เว้นว่างได้หากยังไม่กำหนดจำนวนตอน</p>
          </>
        ) : (
          <>
            <label htmlFor="project-editor-value" className="text-ds-body-sm">ชื่อตอน</label>
            <input id="project-editor-value" name="value" className={`min-h-11 ${field}`} required maxLength={150} defaultValue={editor.kind === "chapter" ? editor.value : ""} />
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

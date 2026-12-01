"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { prepareInlineImage } from "@/data/inline-image";
import { isWriterProseBlockReady, maxWriterProseBlocks, writerProseKinds, type WriterProseBlock } from "@/data/writer-prose";
import { joinProseDocument, proseInsertLabel, splitProseDocument, type WriterProseInsert } from "@/data/writer-prose-document";
import type { ReaderBioImage } from "@/data/reader-preferences";
import RichTextEditor, { type ProseEditorControls } from "./RichTextEditor";
import StoryProseBlocks from "./StoryProseBlocks";
import WriterChatVoiceEditor from "./WriterChatVoiceEditor";

const control = "ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm disabled:opacity-50";
const field = "ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body-sm";
const insertKinds = ["letter", "postcard", "audio"] as const;
type InsertKind = (typeof insertKinds)[number];

function newInsert(kind: InsertKind): WriterProseInsert {
  const base = { id: crypto.randomUUID(), title: "" };
  if (kind === "audio") return { ...base, kind, src: "", transcript: "" };
  return { ...base, kind, message: "" };
}

export default function WriterProseEditor({ blocks, onChange, onBusyChange }: {
  blocks: WriterProseBlock[];
  onChange: (blocks: WriterProseBlock[]) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const id = useId();
  const [initial] = useState(() => joinProseDocument(blocks));
  const [bio, setBio] = useState(initial.bio);
  const inserts = useRef(initial.inserts);
  const editor = useRef<ProseEditorControls>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const [attachment, setAttachment] = useState<{ slot?: number; block: WriterProseInsert }>();
  const [preview, setPreview] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [error, setError] = useState("");
  const selected = attachment?.block;
  const selectedId = selected?.id;
  const selectedKind = selected && writerProseKinds[selected.kind];
  const attachmentSlot = attachment?.slot;

  useEffect(() => {
    if (selectedId) titleInput.current?.focus();
  }, [selectedId]);

  useEffect(() => {
    onBusyChange(imageBusy || mediaBusy || Boolean(selectedId));
  }, [imageBusy, mediaBusy, onBusyChange, selectedId]);

  function startInsert(kind: InsertKind) {
    editor.current?.captureCursor();
    setError("");
    setAttachment({ block: newInsert(kind) });
  }

  function editInsert(slot: number) {
    if (attachment || imageBusy || !inserts.current[slot]) return;
    setError("");
    setAttachment({ slot, block: inserts.current[slot] });
  }

  function update(block: WriterProseInsert) {
    setAttachment((current) => current?.block.id === block.id ? { ...current, block } : current);
  }

  function closeAttachment() {
    setAttachment(undefined);
    setError("");
  }

  function commitAttachment() {
    if (!attachment || !editor.current || !isWriterProseBlockReady(attachment.block)) return;
    const { block, slot } = attachment;
    const index = slot ?? inserts.current.length;
    inserts.current[index] = block;
    editor.current.putInsert(index, proseInsertLabel(block), slot !== undefined);
    closeAttachment();
  }

  function changeDocument(root: HTMLDivElement, images: readonly ReaderBioImage[]) {
    const next = splitProseDocument(root, images, inserts.current);
    const paragraphs = next.filter((block) => block.kind === "text").map((block) => block.document);
    setBio({ text: paragraphs.map((paragraph) => paragraph.text).join("\n\n"), images: paragraphs.flatMap((paragraph) => paragraph.images) });
    onChange(next);
  }

  async function upload(block: Extract<WriterProseBlock, { kind: "postcard" | "photo" }>, file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError("เลือกไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 8 MB");
      return;
    }
    setError("");
    setMediaBusy(true);
    try {
      update({ ...block, image: await prepareInlineImage(file, 960, 0.78) });
    } catch {
      setError("เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์อื่น");
    } finally {
      setMediaBusy(false);
    }
  }

  return (
    <section className="grid min-w-0 gap-ds-2" aria-label="ตัวแก้ไขเนื้อเรื่อง">
      <div className="flex flex-wrap items-center justify-between gap-ds-2">
        <h3 className="text-ds-body font-semibold">เนื้อเรื่อง</h3>
        <button type="button" className={control} disabled={imageBusy || Boolean(attachment)} aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? "กลับไปเขียน" : "ดูตัวอย่างผู้อ่าน"}
        </button>
      </div>
      <div hidden={preview}>
        <RichTextEditor prose bio={bio} onChange={setBio} onBusyChange={setImageBusy} proseDocument={{
          initialHtml: initial.html,
          controls: editor,
          onEditInsert: editInsert,
          onChange: changeDocument,
          toolbar: <select aria-label="แทรกสื่อ" className="ds-input min-h-11 max-w-full px-ds-2 text-ds-body-sm max-sm:w-[5.25rem]" value=""
            disabled={imageBusy || Boolean(attachment) || blocks.length >= maxWriterProseBlocks}
            onChange={(event) => startInsert(event.target.value as InsertKind)}>
            <option value="" disabled>แทรกสื่อ</option>
            {insertKinds.map((kind) => <option key={kind} value={kind}>{writerProseKinds[kind]}</option>)}
          </select>,
          panel: selected && (
            <div className="grid min-w-0 gap-ds-2 border-b border-arn-border p-ds-3" aria-label={selectedKind}>
              <h4 className="text-ds-body-sm font-semibold">{attachmentSlot === undefined ? "แทรก" : "แก้ไข"}{selectedKind}</h4>
              <label className="grid gap-ds-1 text-ds-body-sm">
                {selected.kind === "photo" ? "คำกำกับภาพ (ไม่บังคับ)" : "ชื่อที่ผู้อ่านจะเห็น"}
                <input ref={titleInput} className={field} disabled={mediaBusy} maxLength={120} value={selected.title}
                  onChange={(event) => update({ ...selected, title: event.target.value })} />
              </label>
              {(selected.kind === "letter" || selected.kind === "postcard") && <label className="grid gap-ds-1 text-ds-body-sm">
                {selected.kind === "letter" ? "ข้อความในจดหมาย" : "ข้อความด้านหลัง"}
                <textarea className={field} disabled={mediaBusy} rows={4} maxLength={4000} value={selected.message}
                  onChange={(event) => update({ ...selected, message: event.target.value })} />
              </label>}
              {selected.kind === "audio" && <>
                <WriterChatVoiceEditor id={`${id}-audio`} src={selected.src} onChange={(src) => update({ ...selected, src })} onBusyChange={setMediaBusy} />
                <label className="grid gap-ds-1 text-ds-body-sm">ข้อความถอดเสียง (ไม่บังคับ)
                  <textarea className={field} disabled={mediaBusy} rows={3} maxLength={2000} value={selected.transcript}
                    onChange={(event) => update({ ...selected, transcript: event.target.value })} />
                </label>
              </>}
              {(selected.kind === "photo" || selected.kind === "postcard") && <>
                {selected.image && <Image {...selected.image} alt={selected.image.alt || selected.title || "ภาพประกอบ"} sizes="240px"
                  unoptimized={selected.image.src.startsWith("data:")} className="h-auto max-h-32 w-auto max-w-full rounded-ds-sm object-contain" />}
                <label className="grid gap-ds-1 text-ds-body-sm">
                  {selected.image ? "เปลี่ยนภาพ" : selected.kind === "photo" ? "เลือกไฟล์ภาพ" : "เลือกภาพหน้าการ์ด (ไม่บังคับ)"}
                  <input className={field} disabled={mediaBusy} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void upload(selected, file);
                  }} />
                </label>
              </>}
              {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
              <div className="flex flex-wrap gap-ds-2">
                {attachmentSlot !== undefined && <button className={control} type="button" disabled={mediaBusy} onClick={() => {
                  editor.current?.removeInsert(attachmentSlot);
                  closeAttachment();
                }}>นำออก</button>}
                <div className="ml-auto flex flex-wrap gap-ds-2">
                  <button className={control} type="button" disabled={mediaBusy} onClick={closeAttachment}>ยกเลิก</button>
                  <button className="ds-button-primary min-h-11 px-ds-3 text-ds-body-sm disabled:opacity-50" type="button"
                    disabled={mediaBusy || !isWriterProseBlockReady(selected)} onClick={commitAttachment}>
                    {attachmentSlot === undefined ? "แทรกลงในเรื่อง" : "บันทึกการแก้ไข"}
                  </button>
                </div>
              </div>
            </div>
          ),
        }} />
      </div>
      {preview && (
        <div className="mx-auto w-full max-w-[70ch] rounded-ds-md border border-arn-border bg-arn-canvas p-ds-3 sm:p-ds-5">
          {blocks.some(isWriterProseBlockReady) ? <StoryProseBlocks blocks={blocks.filter(isWriterProseBlockReady)} /> : <p>ยังไม่มีเนื้อหาให้ดูตัวอย่าง</p>}
        </div>
      )}
    </section>
  );
}

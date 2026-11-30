"use client";

import Image from "next/image";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CommentEmojiPicker from "./CommentEmojiPicker";
import { prepareInlineImage } from "@/data/inline-image";
import { isWriterChatMessageReady, lemonChatSticker, lemonChatStickerDescription, writerChatImageLimit, type WriterChatImageKind, type WriterChatMediaKind, type WriterChatMessage } from "@/data/writer-chat";
import type { WriterCharacter } from "@/data/writer-drafts";
import { WriterChatAttachment, WriterChatExtraFields, writerChatAttachmentLabels as mediaLabels } from "./WriterChatAttachments";

const control = "ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50";
const field = "ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const stickerTypes = ["image/png", "image/webp"];
type ChatInsertion = { index: number; message: WriterChatMessage; narration: boolean };

export default function WriterChapterChat({ characters, messages, onChange, onBusyChange, useLemonSticker }: {
  characters: WriterCharacter[];
  messages: WriterChatMessage[];
  onChange: (messages: WriterChatMessage[]) => void;
  onBusyChange: (busy: boolean) => void;
  useLemonSticker: boolean;
}) {
  const id = useId();
  const section = useRef<HTMLElement>(null);
  const transcript = useRef<HTMLOListElement>(null);
  const textField = useRef<HTMLTextAreaElement>(null);
  const fileField = useRef<HTMLInputElement>(null);
  const speakerField = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(messages.length === 0);
  const [activeMessage, setActiveMessage] = useState<{ index: number; narration: boolean } | null>(null);
  const [insertion, setInsertion] = useState<ChatInsertion | null>(null);
  const [visibleCount, setVisibleCount] = useState(1);
  const [playbackRun, setPlaybackRun] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const visible = editing || showAll ? messages.length : Math.min(visibleCount, messages.length);
  const nextMessage = messages[visible];
  const sameSenderNext = Boolean(nextMessage?.speaker && nextMessage.speaker === messages[visible - 1]?.speaker);
  const [leftSpeaker, rightSpeaker] = new Set(characters.map(({ name }) => name.trim()).filter(Boolean));
  const outgoing = rightSpeaker ?? messages.find(({ speaker }) => speaker.trim())?.speaker.trim();
  const insertionIndex = insertion?.index;
  const attachmentBusy = uploading || voiceBusy;

  useEffect(() => {
    if (!nextMessage) return;
    const delay = nextMessage.media ? (sameSenderNext ? 520 : 760)
      : Math.min(1250, (sameSenderNext ? 240 : 490) + nextMessage.text.length * 9);
    const timer = window.setTimeout(() => setVisibleCount((count) => count + 1), delay);
    return () => window.clearTimeout(timer);
  }, [nextMessage, sameSenderNext, visible]);

  useEffect(() => {
    const list = transcript.current;
    if (!editing && !showAll && list) list.scrollTop = list.scrollHeight;
  }, [editing, showAll, visible]);

  useEffect(() => {
    if (activeMessage !== null || insertionIndex !== undefined) (textField.current ?? fileField.current ?? speakerField.current)?.focus();
  }, [activeMessage, insertionIndex]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShowAll(true);
  }, []);

  function replay() {
    setActiveMessage(null);
    setPlaybackRun((run) => run + 1);
    setVisibleCount(1);
    setShowAll(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setEditing(false);
  }

  function updateMessage(index: number, update: Partial<WriterChatMessage>) {
    onChange(messages.map((message, position) => position === index ? { ...message, ...update } : message));
  }

  function startInsertion(index: number) {
    const speaker = messages[index - 1]?.speaker || messages[index]?.speaker || characters[0]?.name || "";
    setActiveMessage(null);
    setUploadError("");
    setInsertion({ index, message: { speaker, text: "" }, narration: false });
    onBusyChange(true);
  }

  function finishInsertion(didAdd: boolean) {
    if (!insertion) return;
    const { index, message, narration } = insertion;
    if (didAdd) {
      const addedMessage = narration ? { text: message.text, speaker: "" } : message;
      onChange([...messages.slice(0, index), addedMessage, ...messages.slice(index)]);
    }
    setInsertion(null);
    setUploadError("");
    onBusyChange(false);
    focusControl(didAdd ? `[data-edit-message="${index}"]` : `[data-insert-at="${index}"]`);
  }

  function focusControl(selector: string) {
    window.requestAnimationFrame(() => section.current?.querySelector<HTMLElement>(selector)?.focus());
  }

  async function uploadImage(message: WriterChatMessage, kind: WriterChatImageKind, file: File, update: (update: Partial<WriterChatMessage>) => void) {
    const types = kind === "sticker" ? stickerTypes : photoTypes;
    if (!types.includes(file.type) || file.size > 8 * 1024 * 1024) {
      setUploadError(`กรุณาเลือกไฟล์ ${kind === "sticker" ? "PNG หรือ WebP" : "JPG, PNG หรือ WebP"} ขนาดไม่เกิน 8 MB`);
      return;
    }
    setUploadError("");
    setUploading(true);
    onBusyChange(true);
    try {
      let image = await prepareInlineImage(file, kind === "sticker" ? 320 : 800);
      if (image.src.length > writerChatImageLimit) image = await prepareInlineImage(file, kind === "sticker" ? 240 : 640, 0.68);
      if (image.src.length > writerChatImageLimit) {
        setUploadError("ไฟล์ยังมีขนาดใหญ่หลังย่อ กรุณาเลือกรูปที่เล็กลง");
        return;
      }
      const text = message.media?.kind === "sticker" && message.media.image?.src === lemonChatSticker.src && message.text === lemonChatStickerDescription ? "" : message.text;
      update({ text, media: { kind, image } });
    } catch {
      setUploadError("เปิดไฟล์นี้ไม่ได้ กรุณาเลือกรูปอื่น");
    } finally {
      setUploading(false);
      onBusyChange(Boolean(insertion));
    }
  }

  function finishEditing(index: number, remove: boolean) {
    if (remove) onChange(messages.filter((_, position) => position !== index));
    setActiveMessage(null);
    setUploadError("");
    const controlAfterDelete = index < messages.length - 1 ? `[data-edit-message="${index}"]` : `[data-insert-at="${messages.length - 1}"]`;
    focusControl(remove ? controlAfterDelete : `[data-edit-message="${index}"]`);
  }

  function messageFields(message: WriterChatMessage, update: (update: Partial<WriterChatMessage>, narration?: boolean) => void, narration: boolean, position?: number) {
    const media = message.media;
    const label = narration ? "คำบรรยาย" : media ? mediaLabels[media.kind] : "ข้อความ";
    return (
      <fieldset disabled={uploading} className="grid min-w-0 grid-cols-1 gap-ds-2">
        {position !== undefined && (
          <>
            <legend className="mb-ds-2 break-words text-ds-body font-medium text-arn-accent-soft">
              {messages.length === 0 ? "เพิ่มรายการแรก" : position === messages.length ? "เพิ่มท้ายบทสนทนา" : position === 0 ? "แทรกก่อนรายการแรก" : `แทรกหลังรายการที่ ${position}`}
            </legend>
            <label htmlFor={`${id}-kind`} className="text-ds-body-sm">ประเภท</label>
            <select id={`${id}-kind`} disabled={voiceBusy} className={`min-h-11 ${field}`} value={narration ? "narration" : media?.kind ?? "text"} onChange={(event) => {
              const kind = event.target.value as "text" | "narration" | WriterChatMediaKind;
              const usePreset = kind === "sticker" && useLemonSticker;
              const previousText = media?.kind === "sticker" && media.image?.src === lemonChatSticker.src && message.text === lemonChatStickerDescription ? "" : message.text;
              const nextMedia = kind === "location" ? { kind, name: "", style: "city" as const, mapUrl: "" }
                : kind === "voice" ? { kind, src: "" }
                  : kind === "youtube" ? { kind, url: "" }
                    : kind === "text" || kind === "narration" ? undefined : { kind, image: usePreset ? lemonChatSticker : undefined };
              setUploadError("");
              update({ text: previousText || (usePreset ? lemonChatStickerDescription : ""), media: nextMedia }, kind === "narration");
            }}>
              <option value="text">ข้อความ</option>
              <option value="narration">คำบรรยาย</option>
              {Object.entries(mediaLabels).map(([kind, label]) => <option value={kind} key={kind}>{label}</option>)}
            </select>
          </>
        )}
        {!narration && (
          <>
            <label htmlFor={`${id}-speaker`} className="text-ds-body-sm">{media ? "ผู้ส่ง" : "ผู้พูด"}</label>
            <input ref={speakerField} id={`${id}-speaker`} disabled={voiceBusy} list={`${id}-characters`} className={`min-h-11 ${field}`} value={message.speaker} onChange={(event) => update({ speaker: event.target.value })} placeholder={media ? "ระบุผู้ส่ง" : "เว้นว่างสำหรับคำบรรยาย"} />
            <datalist id={`${id}-characters`}>{Array.from(new Set(characters.map(({ name }) => name))).map((name) => <option key={name} value={name} />)}</datalist>
          </>
        )}
        {media && (media.kind === "photo" || media.kind === "sticker") ? (
          <>
            {media.image && <WriterChatAttachment message={message} />}
            <label htmlFor={`${id}-file`} className="text-ds-body-sm">{media.image ? `เปลี่ยน${label}` : `เลือก${label}`}</label>
            <input ref={fileField} id={`${id}-file`} type="file" accept={(media.kind === "sticker" ? stickerTypes : photoTypes).join(",")} className={`min-h-11 ${field}`} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void uploadImage(message, media.kind, file, update);
            }} />
            {uploading && <p role="status" className="text-ds-body-sm text-arn-muted">กำลังเตรียมรูป…</p>}
            {uploadError && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{uploadError}</p>}
            <label htmlFor={`${id}-text`} className="text-ds-body-sm">คำอธิบาย{label}</label>
            <input id={`${id}-text`} className={`min-h-11 ${field}`} value={message.text} onChange={(event) => update({ text: event.target.value })} />
          </>
        ) : media && (media.kind === "location" || media.kind === "voice" || media.kind === "youtube") ? (
          <WriterChatExtraFields media={media} text={message.text} onMediaChange={(media) => update({ media })} onTextChange={(text) => update({ text })} onBusyChange={(busy) => {
            setVoiceBusy(busy);
            onBusyChange(busy || Boolean(insertion));
          }} />
        ) : (
          <>
            <label htmlFor={`${id}-text`} className="text-ds-body-sm">{label}</label>
            <textarea ref={textField} id={`${id}-text`} rows={position === undefined ? 3 : 2} className={`resize-y ${field}`} value={message.text} onChange={(event) => update({ text: event.target.value })} />
            <CommentEmojiPicker inputRef={textField} value={message.text} onChange={(text) => update({ text })} maxLength={Infinity} showLabel inline closeOnInsert />
          </>
        )}
        <div className="flex flex-wrap justify-end gap-ds-2">
          {position === undefined && activeMessage !== null ? (
            <>
              <button type="button" className={control} disabled={voiceBusy} onClick={() => finishEditing(activeMessage.index, true)}>ลบ{label}</button>
              <button type="button" className={control} disabled={voiceBusy} onClick={() => finishEditing(activeMessage.index, false)}>เสร็จ</button>
            </>
          ) : (
            <>
              <button type="button" className={control} disabled={voiceBusy} onClick={() => finishInsertion(false)}>ยกเลิกรายการนี้</button>
              <button type="button" className="ds-button-primary min-h-11 px-ds-3 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={voiceBusy || !isWriterChatMessageReady(message)} onClick={() => finishInsertion(true)}>
                {position === messages.length ? `เพิ่ม${label}` : `แทรก${label}`}
              </button>
            </>
          )}
        </div>
      </fieldset>
    );
  }

  function insertionSlot(index: number) {
    if (!editing) return null;
    if (insertion?.index === index) {
      return (
        <li className="min-w-0 rounded-ds-md border border-arn-border-strong bg-arn-surface p-ds-3">
          {messageFields(insertion.message, (update, narration) => setInsertion((current) => current && {
            ...current,
            message: { ...current.message, ...update },
            narration: narration ?? current.narration,
          }), insertion.narration, index)}
        </li>
      );
    }
    if (index === messages.length || insertion) return null;
    return (
      <li className="flex min-w-0 items-center gap-ds-2 before:h-px before:flex-1 before:bg-arn-border after:h-px after:flex-1 after:bg-arn-border">
        <button type="button" data-insert-at={index} className={`${control} gap-ds-1`} disabled={attachmentBusy} aria-label={index ? `แทรกตรงนี้ หลังรายการที่ ${index}` : undefined} onClick={() => startInsertion(index)}>
          <span aria-hidden="true">+</span> {index ? "แทรกตรงนี้" : "แทรกก่อนรายการแรก"}
        </button>
      </li>
    );
  }

  return (
    <section ref={section} className="min-w-0 overflow-hidden rounded-ds-md border border-arn-border bg-arn-canvas" aria-labelledby={`${id}-heading`}>
      <header className="flex flex-wrap items-center justify-between gap-ds-2 border-b border-arn-border bg-arn-surface px-ds-3 py-ds-2">
        <h3 id={`${id}-heading`} className="text-ds-h3">{editing ? "แก้ไขบทสนทนา" : "ตัวอย่างบทสนทนา"}</h3>
        <div className="flex flex-wrap gap-ds-2">
          {editing ? (
            <button type="button" className={control} onClick={replay} disabled={attachmentBusy || Boolean(insertion) || !messages.some(isWriterChatMessageReady)}>ดูตัวอย่าง</button>
          ) : (
            <>
              {visible < messages.length && <button type="button" className={control} onClick={() => setShowAll(true)}>แสดงทั้งหมด</button>}
              {visible === messages.length && messages.length > 1 && <button type="button" className={control} onClick={replay}>เล่นใหม่</button>}
              <button type="button" className={control} onClick={() => setEditing(true)}>แก้ไขข้อความ</button>
            </>
          )}
        </div>
      </header>
      {messages.length === 0 && !insertion && <p className="px-ds-4 py-ds-6 text-center text-ds-body-sm text-arn-muted">ยังไม่มีข้อความในตอนนี้</p>}
      <ol ref={transcript} aria-label="ข้อความในตอน" role="list" className="grid content-start gap-ds-1 overflow-y-auto overscroll-contain px-ds-3 py-ds-3 empty:hidden max-h-[min(48dvh,30rem)] md:px-ds-4">
        {insertionSlot(0)}
        {messages.slice(0, visible).map((message, index) => {
          const speaker = message.speaker.trim();
          const image = characters.find(({ name }) => name === speaker)?.image;
          const isOutgoing = Boolean(speaker && speaker === outgoing);
          const sameSender = Boolean(speaker && speaker === messages[index - 1]?.speaker.trim());
          const media = message.media;
          const narration = !speaker && !media;
          const label = narration ? "คำบรรยาย" : media ? mediaLabels[media.kind] : "ข้อความ";
          const placement = !speaker ? "justify-self-center" : isOutgoing ? "justify-self-end" : "justify-self-start";
          const otherSpeaker = speaker && leftSpeaker && rightSpeaker ? (isOutgoing ? leftSpeaker : rightSpeaker) : undefined;

          if (editing && activeMessage?.index === index) {
            return (
              <Fragment key={index}>
                <li className="min-w-0 rounded-ds-md border border-arn-border-strong bg-arn-surface p-ds-3">
                  {messageFields(message, (update) => updateMessage(index, update), activeMessage.narration)}
                </li>
                {insertionSlot(index + 1)}
              </Fragment>
            );
          }

          const bubble = (
            <>
              {speaker && <span className={sameSender ? "sr-only" : "block break-words text-ds-meta text-arn-muted"}>{speaker}</span>}
              {media ? <WriterChatAttachment key={playbackRun} message={message} interactive={!editing} /> : <span className="block whitespace-pre-wrap break-words text-ds-body">{message.text || "ข้อความว่าง"}</span>}
            </>
          );
          const skin = media?.kind === "sticker" ? "border-transparent" : isOutgoing ? "border-arn-border-strong bg-arn-raised" : "border-arn-border bg-arn-soft";
          const bubbleClass = `relative min-w-0 rounded-ds-lg border py-ds-1 ${!speaker ? "border-transparent px-ds-3 text-center text-arn-muted" : `${skin} ${media ? "px-ds-1" : "px-ds-3"} text-left`}`;

          return (
            <Fragment key={index}>
              <li className={`flex max-w-[95%] min-w-0 items-start gap-ds-2 sm:max-w-[82%] ${placement} ${isOutgoing ? "flex-row-reverse" : ""} ${index > 0 && !sameSender ? "mt-ds-2" : ""}`}>
                {image && (sameSender ? <span aria-hidden="true" className="w-8 shrink-0" /> : <Image src={image} alt="" width={32} height={32} unoptimized className="h-8 w-8 shrink-0 rounded-full object-cover" />)}
                {editing ? (
                  <button type="button" disabled={attachmentBusy || Boolean(insertion)} data-edit-message={index} aria-label={`แก้ไข${label}ที่ ${index + 1}${speaker ? ` ของ ${speaker}` : ""}`} className={`min-h-11 hover:border-arn-border-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arn-accent disabled:opacity-50 ${bubbleClass}`} onClick={() => { setUploadError(""); setActiveMessage({ index, narration }); }}>{bubble}</button>
                ) : <div className={bubbleClass}>{bubble}</div>}
                {editing && otherSpeaker && (
                  <button type="button" className="ds-button-secondary size-11 shrink-0 disabled:opacity-50"
                    disabled={attachmentBusy || Boolean(insertion)}
                    aria-label={`ย้าย${label}ที่ ${index + 1} ให้ ${otherSpeaker}`}
                    title={`ย้ายไปฝั่ง${isOutgoing ? "ซ้าย" : "ขวา"} · ${otherSpeaker}`}
                    onClick={() => updateMessage(index, { speaker: otherSpeaker })}>
                    <FontAwesomeIcon icon={isOutgoing ? faArrowLeft : faArrowRight} aria-hidden="true" className="size-4" />
                  </button>
                )}
              </li>
              {insertionSlot(index + 1)}
            </Fragment>
          );
        })}
      </ol>
      {editing && (
        <div className="border-t border-arn-border bg-arn-surface px-ds-3 py-ds-2">
          <button type="button" data-insert-at={messages.length} className={`${control} gap-ds-1`} disabled={attachmentBusy || Boolean(insertion)} onClick={() => startInsertion(messages.length)}>
            <span aria-hidden="true">+</span> {messages.length ? "เพิ่มท้ายบทสนทนา" : "เพิ่มรายการแรก"}
          </button>
        </div>
      )}
    </section>
  );
}

"use client";

import Image from "next/image";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { faCheck, faEye, faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CommentEmojiPicker from "./CommentEmojiPicker";
import { prepareInlineImage } from "@/data/inline-image";
import { getWriterChatSticker, isWriterChatMessageReady, lemonChatSticker, lemonChatStickerDescription, readWriterChatTheme, writerChatImageLimit, writerChatThemes, type WriterChatMediaKind, type WriterChatMessage, type WriterChatTheme } from "@/data/writer-chat";
import type { WriterCharacter } from "@/data/writer-drafts";
import { WriterChatAttachment, WriterChatExtraFields, writerChatAttachmentLabels as mediaLabels } from "./WriterChatAttachments";
import WriterChatStickerPicker from "./WriterChatStickerPicker";
import StoryChatPlayback from "./StoryChatPlayback";
import styles from "./WriterChapterChat.module.css";

const secondaryButton = "ds-button-secondary min-h-11 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50";
const control = `${secondaryButton} px-ds-3`;
const previewControl = `${control} gap-ds-2 rounded-full`;
const field = "ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
type ChatItemEditor = { mode: "insert" | "edit"; index: number; message: WriterChatMessage; narration: boolean; previousSpeaker?: string };

export default function WriterChapterChat({ characters, messages, onChange, chapterTitle, chatTheme, onThemeChange, chatViewer, onViewerChange, preview, onOpenPreview, itemActionArea, onItemEditingChange }: {
  characters: WriterCharacter[];
  messages: WriterChatMessage[];
  onChange: (messages: WriterChatMessage[]) => void;
  chapterTitle: string;
  chatTheme: WriterChatTheme;
  onThemeChange: (theme: WriterChatTheme) => void;
  chatViewer?: string;
  onViewerChange: (viewer: string) => void;
  preview: boolean;
  onOpenPreview: () => void;
  itemActionArea: HTMLDivElement | null;
  onItemEditingChange: (editing: boolean) => void;
}) {
  const id = useId();
  const section = useRef<HTMLElement>(null);
  const transcript = useRef<HTMLOListElement>(null);
  const editorScrollTop = useRef(0);
  const kindField = useRef<HTMLSelectElement>(null);
  const textField = useRef<HTMLTextAreaElement>(null);
  const [itemEditor, setItemEditor] = useState<ChatItemEditor | null>(null);
  const [uploading, setUploading] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const speakerNames = [...new Set(characters.map(({ name }) => name.trim()).filter(Boolean))];
  const messageSenders = messages.map(({ speaker }) => speaker.trim()).filter(Boolean);
  const viewerChoices = [...new Set([...speakerNames, ...messageSenders, ...(chatViewer ? [chatViewer] : [])])];
  const outgoing = chatViewer ?? speakerNames[1] ?? messageSenders[0] ?? speakerNames[0];
  const itemIndex = itemEditor?.index;
  const itemMode = itemEditor?.mode;
  const attachmentBusy = uploading || voiceBusy;

  useEffect(() => {
    if (itemMode === "edit") kindField.current?.focus();
    else if (itemMode === "insert") textField.current?.focus();
  }, [itemIndex, itemMode]);

  useEffect(() => {
    if (!preview && transcript.current) transcript.current.scrollTop = editorScrollTop.current;
  }, [preview]);

  function startItemEditor(mode: ChatItemEditor["mode"], index: number) {
    const speaker = messages[index - 1]?.speaker || messages[index]?.speaker || characters[0]?.name || "";
    const message = mode === "edit" ? messages[index] : { speaker, text: "" };
    setUploadError("");
    setItemEditor({ mode, index, message, narration: mode === "edit" && !message.speaker.trim() && !message.media });
    onItemEditingChange(true);
  }

  function finishItem(action: "apply" | "cancel" | "delete") {
    if (!itemEditor || attachmentBusy) return;
    const { mode, index, message } = itemEditor;
    if (action === "apply" && !isWriterChatMessageReady(message)) return;
    if (action !== "cancel") {
      const updated = [...messages];
      if (action === "delete") updated.splice(index, 1);
      else updated.splice(index, mode === "edit" ? 1 : 0, message);
      onChange(updated);
    }
    setItemEditor(null);
    setUploadError("");
    onItemEditingChange(false);
    const focusInsertion = (action === "cancel" && mode === "insert") || (action === "delete" && index === messages.length - 1);
    const selector = focusInsertion ? `[data-insert-at="${index}"]` : `[data-edit-message="${index}"]`;
    window.requestAnimationFrame(() => section.current?.querySelector<HTMLElement>(selector)?.focus());
  }

  async function uploadPhoto(file: File, update: (update: Partial<WriterChatMessage>) => void) {
    if (!photoTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
      setUploadError("กรุณาเลือกไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 8 MB");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      let image = await prepareInlineImage(file, 800);
      if (image.src.length > writerChatImageLimit) image = await prepareInlineImage(file, 640, 0.68);
      if (image.src.length > writerChatImageLimit) {
        setUploadError("ไฟล์ยังมีขนาดใหญ่หลังย่อ กรุณาเลือกรูปที่เล็กลง");
        return;
      }
      update({ media: { kind: "photo", image } });
    } catch {
      setUploadError("เปิดไฟล์นี้ไม่ได้ กรุณาเลือกรูปอื่น");
    } finally {
      setUploading(false);
    }
  }
  function updateItem(update: Partial<WriterChatMessage>, narration?: boolean) {
    setItemEditor((current) => {
      if (!current) return current;
      if (narration === undefined) return { ...current, message: { ...current.message, ...update } };
      const speaker = current.narration ? current.previousSpeaker || characters[0]?.name || "" : current.message.speaker;
      return { ...current, narration, previousSpeaker: narration ? speaker : undefined, message: { ...current.message, ...update, speaker: narration ? "" : speaker } };
    });
  }

  function messageFields({ mode, index, message, narration }: ChatItemEditor) {
    const update = updateItem;
    const media = message.media;
    const label = narration ? "คำบรรยาย" : media ? mediaLabels[media.kind] : "ข้อความ";
    const previousText = media?.kind === "sticker" && media.image?.src === lemonChatSticker.src && message.text === lemonChatStickerDescription ? "" : message.text;
    return (
      <fieldset disabled={uploading} className="grid min-w-0 grid-cols-1 gap-ds-2">
        <legend className="mb-ds-2 break-words text-ds-body font-medium text-arn-accent-soft">
          {mode === "edit" ? `แก้ไขรายการที่ ${index + 1}` : messages.length === 0 ? "เพิ่มรายการแรก" : index === messages.length ? "เพิ่มท้ายบทสนทนา" : index === 0 ? "แทรกก่อนรายการแรก" : `แทรกหลังรายการที่ ${index}`}
        </legend>
        <label htmlFor={`${id}-kind`} className="text-ds-body-sm">ประเภท</label>
        <select ref={kindField} id={`${id}-kind`} disabled={voiceBusy} className={`min-h-11 ${field}`} value={narration ? "narration" : media?.kind ?? "text"} onChange={(event) => {
          const kind = event.target.value as "text" | "narration" | WriterChatMediaKind;
          const nextMedia = kind === "location" ? { kind, name: "", style: "city" as const }
            : kind === "voice" ? { kind, src: "" }
              : kind === "youtube" ? { kind, url: "" }
                : kind === "text" || kind === "narration" ? undefined : { kind };
          setUploadError("");
          update({ text: previousText, media: nextMedia }, kind === "narration");
        }}>
          <option value="text">ข้อความ</option>
          <option value="narration">คำบรรยาย</option>
          {Object.entries(mediaLabels).map(([kind, label]) => <option value={kind} key={kind}>{label}</option>)}
        </select>
        {!narration && (
          <>
            <label htmlFor={`${id}-speaker`} className="text-ds-body-sm">{media ? "ผู้ส่ง" : "ผู้พูด"}</label>
            {speakerNames.length > 0 && (
              <div role="group" aria-label={media ? "เลือกผู้ส่ง" : "เลือกผู้พูด"} className="flex min-w-0 flex-wrap gap-ds-2">
                {speakerNames.map((name) => (
                  <button key={name} type="button" className={`${control} max-w-full break-words aria-pressed:border-arn-accent aria-pressed:bg-arn-raised aria-pressed:text-arn-accent-soft`}
                    disabled={voiceBusy} aria-pressed={message.speaker.trim() === name} onClick={() => update({ speaker: name })}>
                    {name}
                  </button>
                ))}
              </div>
            )}
            <input id={`${id}-speaker`} disabled={voiceBusy} className={`min-h-11 ${field}`} value={message.speaker} onChange={(event) => update({ speaker: event.target.value })} placeholder={media ? "ระบุผู้ส่ง" : "เว้นว่างสำหรับคำบรรยาย"} />
          </>
        )}
        {media?.kind === "sticker" ? (
          <div className="grid min-w-0 gap-ds-2">
            {media.image && !getWriterChatSticker(media.image.src) && <WriterChatAttachment message={message} />}
            <WriterChatStickerPicker image={media.image} onSelect={(image) => update({ text: previousText, media: { kind: "sticker", image } })} />
          </div>
        ) : media?.kind === "photo" ? (
          <>
            {media.image && <WriterChatAttachment message={message} />}
            <label htmlFor={`${id}-file`} className="text-ds-body-sm">{media.image ? `เปลี่ยน${label}` : `เลือก${label}`}</label>
            <input id={`${id}-file`} type="file" accept={photoTypes.join(",")} className={`min-h-11 ${field}`} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void uploadPhoto(file, update);
            }} />
            {uploading && <p role="status" className="text-ds-body-sm text-arn-muted">กำลังเตรียมรูป…</p>}
            {uploadError && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{uploadError}</p>}
            <label htmlFor={`${id}-text`} className="text-ds-body-sm">คำอธิบาย{label}</label>
            <input id={`${id}-text`} className={`min-h-11 ${field}`} value={message.text} onChange={(event) => update({ text: event.target.value })} />
          </>
        ) : media && (media.kind === "location" || media.kind === "voice" || media.kind === "youtube") ? (
          <WriterChatExtraFields media={media} text={message.text} onMediaChange={(media) => update({ media })} onTextChange={(text) => update({ text })} onBusyChange={setVoiceBusy} />
        ) : (
          <>
            <label htmlFor={`${id}-text`} className="text-ds-body-sm">{label}</label>
            <textarea ref={textField} id={`${id}-text`} rows={mode === "edit" ? 3 : 2} className={`resize-y ${field}`} value={message.text} onChange={(event) => update({ text: event.target.value })} />
            <CommentEmojiPicker inputRef={textField} value={message.text} onChange={(text) => update({ text })} maxLength={Infinity} showLabel inline closeOnInsert />
          </>
        )}
      </fieldset>
    );
  }

  function insertionSlot(index: number) {
    if (itemEditor?.mode !== "insert" || itemEditor.index !== index) return null;
    return (
      <li className="min-w-0 rounded-ds-md border border-arn-border-strong bg-arn-surface p-ds-3">
        {messageFields(itemEditor)}
      </li>
    );
  }

  if (preview) return <StoryChatPlayback characters={characters} messages={messages} chapterTitle={chapterTitle} chatTheme={chatTheme} outgoing={outgoing} />;

  return (
    <section ref={section} className={`${styles.editorFrame} min-w-0`} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`} className="sr-only">แก้ไขบทสนทนา</h3>
      {!itemEditor && (
        <header className="grid grid-cols-2 gap-ds-2 border-b border-arn-border bg-arn-surface p-ds-2 sm:flex sm:flex-wrap sm:items-center sm:px-ds-3">
          {outgoing && (
            <label className="flex min-w-0 items-center gap-ds-1 text-ds-body-sm text-arn-muted">
              <span className="shrink-0">มุมมอง</span>
              <select aria-label="มุมมองของตัวละคร" className="ds-input min-h-11 min-w-0 flex-1 truncate px-ds-2 text-ds-body-sm sm:w-28"
                value={outgoing} onChange={(event) => onViewerChange(event.target.value)}>
                {viewerChoices.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
          )}
          <label className="flex min-w-0 items-center gap-ds-1 text-ds-body-sm text-arn-muted">
            <span className="shrink-0">ธีม</span>
            <select className="ds-input min-h-11 min-w-0 flex-1 px-ds-2 text-ds-body-sm" value={chatTheme} onChange={(event) => {
              const theme = readWriterChatTheme(event.target.value);
              if (theme) onThemeChange(theme);
            }}>
              {Object.entries(writerChatThemes).map(([theme, label]) => <option key={theme} value={theme}>{label}</option>)}
            </select>
          </label>
          <button type="button" data-open-chat-preview className={`${control} gap-ds-1 sm:ml-auto`} aria-label="ดูตัวอย่างผู้อ่าน"
            disabled={messages.length > 0 && !messages.some(isWriterChatMessageReady)}
            onClick={() => {
              editorScrollTop.current = transcript.current?.scrollTop ?? 0;
              onOpenPreview();
            }}>
            <FontAwesomeIcon icon={faEye} aria-hidden="true" className="size-4 text-arn-accent-soft" />
            ดูตัวอย่าง
          </button>
          <button type="button" data-insert-at={messages.length} className={`${control} gap-ds-1`} onClick={() => startItemEditor("insert", messages.length)}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" className="size-3.5 text-arn-accent-soft" />
            เพิ่มข้อความ
          </button>
        </header>
      )}
      <div className={`${styles.chatTheme} ${styles.chatSurface}`} data-chat-theme={chatTheme}>
        {messages.length === 0 && !itemEditor && <p className="px-ds-4 py-ds-6 text-center text-ds-body-sm text-arn-muted">ยังไม่มีข้อความในตอนนี้</p>}
        <ol ref={transcript} aria-label="ข้อความในตอน" role="list" className="grid max-h-[clamp(10rem,calc(100dvh-18rem),36rem)] content-start gap-ds-1 overflow-y-auto overscroll-contain px-ds-2 py-ds-2 empty:hidden md:px-ds-4">
          {!itemEditor && messages.length > 0 && (
            <li className="justify-self-center">
              <button type="button" data-insert-at={0} className={`${styles.insertButton} ds-focus inline-flex min-h-11 items-center gap-ds-1 rounded-ds-md px-ds-2 text-ds-meta`}
                onClick={() => startItemEditor("insert", 0)}>
                <FontAwesomeIcon icon={faPlus} aria-hidden="true" className="size-3" /> ก่อนรายการแรก
              </button>
            </li>
          )}
          {insertionSlot(0)}
          {messages.map((message, index) => {
            const speaker = message.speaker.trim();
            const image = characters.find(({ name }) => name === speaker)?.image;
            const isOutgoing = Boolean(speaker && speaker === outgoing);
            const sameSender = Boolean(speaker && speaker === messages[index - 1]?.speaker.trim());
            const media = message.media;
            const narration = !speaker && !media;
            const label = narration ? "คำบรรยาย" : media ? mediaLabels[media.kind] : "ข้อความ";
            const placement = !speaker ? "justify-self-center" : isOutgoing ? "justify-self-end" : "justify-self-start";

            if (itemEditor?.mode === "edit" && itemEditor.index === index) {
              return (
                <li key={index} className="min-w-0 rounded-ds-md border border-arn-border-strong bg-arn-surface p-ds-3">
                  {messageFields(itemEditor)}
                </li>
              );
            }

            const bubble = (
              <>
                {speaker && <span className={sameSender ? "sr-only" : "block break-words text-ds-meta text-arn-muted"}>{speaker}</span>}
                {media ? <WriterChatAttachment message={message} /> : <span className="block whitespace-pre-wrap break-words text-ds-body">{message.text || "ข้อความว่าง"}</span>}
              </>
            );
            const skin = media?.kind === "sticker" ? "border-transparent" : isOutgoing ? styles.outgoing : styles.incoming;
            const bubbleClass = `relative min-w-0 rounded-ds-lg border py-ds-1 ${!speaker ? "border-transparent px-ds-3 text-center text-arn-muted" : `${skin} ${media ? "px-ds-1" : "px-ds-3"} text-left`}`;

            return (
              <Fragment key={index}>
                <li className={`flex max-w-[95%] min-w-0 items-start gap-ds-2 sm:max-w-[82%] ${placement} ${isOutgoing ? "flex-row-reverse" : ""} ${index > 0 && !sameSender ? "mt-ds-2" : ""}`}>
                  {image && (sameSender ? <span aria-hidden="true" className="w-8 shrink-0" /> : <Image src={image} alt="" width={32} height={32} unoptimized className="h-8 w-8 shrink-0 rounded-full object-cover" />)}
                  <button type="button" disabled={Boolean(itemEditor)} data-edit-message={index} aria-label={`แก้ไข${label}ที่ ${index + 1}${speaker ? ` ของ ${speaker}` : ""}`} className={`min-h-11 hover:border-arn-border-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arn-accent disabled:opacity-50 ${bubbleClass}`} onClick={() => startItemEditor("edit", index)}>{bubble}</button>
                  {!itemEditor && index + 1 < messages.length && (
                    <button type="button" data-insert-at={index + 1} aria-label={`แทรกหลังรายการที่ ${index + 1}`} title="แทรกหลังรายการนี้"
                      className={`${styles.insertButton} ds-focus grid size-11 shrink-0 place-items-center self-end rounded-full`}
                      onClick={() => startItemEditor("insert", index + 1)}>
                      <FontAwesomeIcon icon={faPlus} aria-hidden="true" className="size-3.5" />
                    </button>
                  )}
                </li>
                {insertionSlot(index + 1)}
              </Fragment>
            );
          })}
        </ol>
      </div>
      {itemEditor && itemActionArea && createPortal(
        <div className="flex flex-wrap items-center gap-ds-2">
          {itemEditor.mode === "edit" && (
            <button type="button" className={`${previewControl} text-[var(--arn-status-danger)]`} disabled={attachmentBusy} onClick={() => finishItem("delete")}>
              <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" className="size-3.5" /> ลบรายการ
            </button>
          )}
          <div className="ml-auto flex flex-wrap justify-end gap-ds-2">
            <button type="button" data-cancel-chat-item className={previewControl} disabled={attachmentBusy} onClick={() => finishItem("cancel")}>ยกเลิกรายการ</button>
            <button type="button" className="ds-button-primary min-h-11 gap-ds-2 rounded-full px-ds-3 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50"
              disabled={attachmentBusy || !isWriterChatMessageReady(itemEditor.message)} onClick={() => finishItem("apply")}>
              <FontAwesomeIcon icon={itemEditor.mode === "edit" ? faCheck : faPlus} aria-hidden="true" className="size-3.5" />
              {itemEditor.mode === "edit" ? "ใช้การแก้ไข" : itemEditor.index === messages.length ? "เพิ่มลงในตอน" : "แทรกลงในตอน"}
            </button>
          </div>
        </div>, itemActionArea,
      )}
    </section>
  );
}

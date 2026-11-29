"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { faArrowRotateLeft, faArrowRotateRight, faBold, faEraser, faHeading, faImage, faItalic, faLink, faListOl, faListUl, faUnderline } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CommentEmojiPicker from "@/components/CommentEmojiPicker";
import { cleanReaderBioMarkup, maxReaderBioImages, maxReaderBioLength, readerBioHtml, readRichTextLink, type ReaderBio, type ReaderBioImage } from "@/data/reader-preferences";
import styles from "./RichTextEditor.module.css";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const tools = [
  { label: "หัวข้อ", icon: faHeading, command: "formatBlock" },
  { label: "ตัวหนา", icon: faBold, command: "bold" },
  { label: "ตัวเอียง", icon: faItalic, command: "italic" },
  { label: "ขีดเส้นใต้", icon: faUnderline, command: "underline" },
  { label: "รายการหัวข้อ", icon: faListUl, command: "insertUnorderedList" },
];
const documentTools = [
  { label: "รายการลำดับเลข", icon: faListOl, command: "insertOrderedList" },
  { label: "ย้อนกลับ", icon: faArrowRotateLeft, command: "undo" },
  { label: "ทำซ้ำ", icon: faArrowRotateRight, command: "redo" },
  { label: "ล้างรูปแบบตัวอักษร", icon: faEraser, command: "removeFormat" },
];
const textColors = [
  ["ขาว", "--arn-color-text-primary"], ["เขียว", "--arn-color-accent"], ["ฟ้า", "--arn-accent-cartoon"],
  ["ม่วง", "--arn-accent-fanfic"], ["ทอง", "--arn-status-warning"], ["ชมพู", "--arn-status-danger"],
];
const control = "ds-button-secondary min-h-11 gap-ds-2 px-ds-3 disabled:opacity-50";
const select = "ds-input min-h-11 max-w-full px-ds-2 text-ds-body-sm";

async function prepareImage(file: File): Promise<ReaderBioImage> {
  const url = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image canvas unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL("image/webp", 0.8), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function RichTextContent({ value, synopsis = false }: { value: ReaderBio; synopsis?: boolean }) {
  return <div className={`${styles.document} ${synopsis ? styles.synopsis : ""}`} dangerouslySetInnerHTML={{ __html: readerBioHtml(value, false, synopsis ? "รูปประกอบเรื่องย่อ" : undefined) }} />;
}

export default function RichTextEditor({ bio, onChange, onBusyChange, synopsis = false }: {
  bio: ReaderBio;
  onChange: (bio: ReaderBio) => void;
  onBusyChange: (busy: boolean) => void;
  synopsis?: boolean;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const selection = useRef<Range | null>(null);
  const selectedImage = useRef<HTMLImageElement | null>(null);
  const images = useRef(bio.images);
  const active = useRef(false);
  const [imageSelected, setImageSelected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [initialHtml] = useState(() => readerBioHtml(bio, true, synopsis ? "รูปประกอบเรื่องย่อ" : undefined));

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function rememberSelection() {
    const current = window.getSelection();
    if (current?.rangeCount && editor.current?.contains(current.getRangeAt(0).commonAncestorContainer)) {
      selection.current = current.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    const root = editor.current;
    const current = window.getSelection();
    if (!root || !current) return null;
    root.focus({ preventScroll: true });
    let range = selection.current;
    if (!range || !root.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(root);
      range.collapse(false);
    }
    current.removeAllRanges();
    current.addRange(range);
    return range;
  }

  function sync() {
    const root = editor.current;
    if (!root) return;
    const nextImages: ReaderBioImage[] = [];
    const markup = cleanReaderBioMarkup(root, index => {
      const image = images.current[index];
      if (!image || nextImages.length >= maxReaderBioImages) return -1;
      return nextImages.push(image) - 1;
    }, synopsis);
    onChange({ text: root.innerText.trim(), images: nextImages, markup });
  }

  function format(command: string, value?: string) {
    rememberSelection();
    if (!restoreSelection()) return;
    document.execCommand(command, false, value);
    rememberSelection();
    sync();
  }

  function insertLink() {
    const url = readRichTextLink(linkUrl.trim());
    if (!url) {
      setError("กรุณาใส่ลิงก์ที่ขึ้นต้นด้วย https:// หรือ http://");
      return;
    }
    const range = restoreSelection();
    if (!range) return;
    if (range.collapsed) {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = url;
      document.execCommand("insertHTML", false, link.outerHTML);
      rememberSelection();
      sync();
    } else format("createLink", url);
    setError("");
    setLinkOpen(false);
    setLinkUrl("");
  }

  function selectImage(image: HTMLImageElement | null) {
    selectedImage.current?.removeAttribute("data-selected");
    selectedImage.current = image;
    image?.setAttribute("data-selected", "true");
    setImageSelected(Boolean(image));
  }

  function insertText(text: string) {
    const range = restoreSelection();
    if (!range) return;
    const remaining = maxReaderBioLength - (editor.current?.innerText.length ?? 0) + range.toString().length;
    if (remaining <= 0) return;
    document.execCommand("insertText", false, text.slice(0, remaining).replace(/[\ud800-\udbff]$/, ""));
    rememberSelection();
    sync();
  }

  function removeImage() {
    const image = selectedImage.current;
    if (!image || !editor.current?.contains(image)) return;
    if (synopsis) {
      const range = document.createRange();
      range.selectNode(image);
      selection.current = range;
      if (!restoreSelection() || !document.execCommand("delete")) image.remove();
    } else image.remove();
    selectImage(null);
    editor.current.focus();
    rememberSelection();
    sync();
  }

  async function addImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    const remaining = maxReaderBioImages - bio.images.length;
    const candidates = files.filter(file => imageTypes.includes(file.type) && file.size <= 5 * 1024 * 1024);
    const notices: string[] = [];
    if (candidates.length !== files.length) notices.push("เลือกไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB");
    if (candidates.length > remaining) notices.push(`แทรกรูปได้สูงสุด ${maxReaderBioImages} รูป`);
    if (!files.length || busy) return;
    const insertionPoint = selection.current?.cloneRange() ?? null;
    onBusyChange(true);
    setBusy(true);
    const results = await Promise.allSettled(candidates.slice(0, remaining).map(prepareImage));
    if (!active.current) return;
    selection.current = insertionPoint;
    const range = restoreSelection();
    if (range) {
      range.collapse(false);
      for (const result of results) {
        if (result.status === "rejected") continue;
        const { src, width, height } = result.value;
        const index = images.current.length;
        images.current = [...images.current, result.value];
        const image = document.createElement("img");
        image.src = src;
        image.alt = synopsis ? "รูปประกอบเรื่องย่อ" : "รูปประกอบแนะนำตัว";
        image.width = width;
        image.height = height;
        image.dataset.bioImage = String(index);
        image.contentEditable = "false";
        image.draggable = false;
        if (!synopsis || !document.execCommand("insertHTML", false, image.outerHTML)) {
          range.insertNode(image);
          range.setStartAfter(image);
          range.collapse(true);
        }
      }
      rememberSelection();
      sync();
    }
    if (results.some(result => result.status === "rejected")) notices.push("เปิดบางรูปไม่ได้ กรุณาเลือกไฟล์อื่น");
    setError(notices.join(" · "));
    setBusy(false);
    onBusyChange(false);
  }

  return (
    <div className="space-y-ds-2">
      <div className="overflow-hidden rounded-ds-md border border-arn-border-strong bg-arn-surface">
        <div aria-label={synopsis ? "เครื่องมือแก้ไขเรื่องย่อ" : "เครื่องมือแก้ไขแนะนำตัว"} className="flex flex-wrap items-start gap-ds-1 border-b border-arn-border bg-arn-raised p-ds-2" role="group">
          {synopsis && (
            <>
              <select aria-label="รูปแบบย่อหน้า" className={select} value="" onChange={event => format("formatBlock", event.target.value)}>
                <option value="" disabled>ย่อหน้า</option>
                <option value="p">ข้อความปกติ</option>
                <option value="h3">หัวข้อ</option>
                <option value="h4">หัวข้อย่อย</option>
                <option value="blockquote">ข้อความอ้างอิง</option>
              </select>
              <select aria-label="ขนาดตัวอักษร" className={select} value="" onChange={event => format("fontSize", event.target.value)}>
                <option value="" disabled>ขนาดตัวอักษร</option>
                {[[2, 13], [3, 15], [4, 18], [5, 24], [6, 32]].map(([size, pixels]) => <option key={size} value={size}>{pixels} px</option>)}
              </select>
              <select aria-label="สีตัวอักษร" className={select} value="" onChange={event => {
                const color = getComputedStyle(editor.current ?? document.documentElement).getPropertyValue(event.target.value).trim();
                if (color) format("foreColor", color);
              }}>
                <option value="" disabled>สีตัวอักษร</option>
                {textColors.map(([label, token]) => <option key={token} value={token}>{label}</option>)}
              </select>
              <select aria-label="จัดแนวข้อความ" className={select} value="" onChange={event => format(event.target.value)}>
                <option value="" disabled>จัดแนว</option>
                <option value="justifyLeft">ชิดซ้าย</option>
                <option value="justifyCenter">กึ่งกลาง</option>
                <option value="justifyRight">ชิดขวา</option>
              </select>
            </>
          )}
          {(synopsis ? [...tools.slice(1), ...documentTools] : tools).map(({ label, icon, command }) => (
            <button aria-label={label} className="ds-button-secondary min-h-11 min-w-11" key={command} onMouseDown={event => event.preventDefault()} onClick={() => format(command, command === "formatBlock" ? "h3" : undefined)} title={label} type="button">
              <FontAwesomeIcon aria-hidden="true" icon={icon} />
            </button>
          ))}
          {synopsis && <button className={control} aria-expanded={linkOpen} onClick={() => { rememberSelection(); setLinkOpen(!linkOpen); }} type="button">
            <FontAwesomeIcon aria-hidden="true" icon={faLink} />แทรกลิงก์
          </button>}
          <button className={control} disabled={busy || bio.images.length >= maxReaderBioImages} onClick={() => { rememberSelection(); fileInput.current?.click(); }} type="button">
            <FontAwesomeIcon aria-hidden="true" icon={faImage} />{busy ? "กำลังเตรียมรูป…" : "แทรกรูป"}
          </button>
          {!synopsis && <CommentEmojiPicker onInsert={insertText} showLabel inline />}
          {imageSelected && <button className="ds-button-secondary min-h-11 px-ds-3" onClick={removeImage} type="button">นำรูปที่เลือกออก</button>}
        </div>
        {linkOpen && (
          <div className="flex flex-wrap items-end gap-ds-2 border-b border-arn-border p-ds-2">
            <label className="grid min-w-0 flex-1 gap-ds-1 text-ds-body-sm">
              ที่อยู่ลิงก์
              <input className={select} inputMode="url" value={linkUrl} placeholder="https://…" onChange={event => setLinkUrl(event.target.value)} onKeyDown={event => {
                if (event.key === "Enter") { event.preventDefault(); insertLink(); }
              }} />
            </label>
            <button className={control} type="button" onClick={insertLink}>ใส่ลิงก์</button>
          </div>
        )}
        <div className="bg-arn-canvas p-ds-2 sm:p-ds-4">
          <div
            aria-label={synopsis ? "เขียนเรื่องย่อ" : "เอกสารแนะนำตัว"}
            aria-multiline="true"
            className={`${styles.document} ${styles.editor} ${synopsis ? styles.synopsis : ""}`}
            contentEditable
            dangerouslySetInnerHTML={{ __html: initialHtml }}
            onClick={event => {
              if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
              selectImage(event.target instanceof HTMLImageElement ? event.target : null);
            }}
            onDrop={event => event.preventDefault()}
            onInput={() => { sync(); rememberSelection(); }}
            onKeyDown={event => {
              if (selectedImage.current && (event.key === "Delete" || event.key === "Backspace")) {
                event.preventDefault();
                removeImage();
              }
            }}
            onPaste={event => { event.preventDefault(); rememberSelection(); insertText(event.clipboardData.getData("text/plain")); }}
            onSelect={rememberSelection}
            ref={editor}
            role="textbox"
            suppressContentEditableWarning
          />
        </div>
      </div>
      <input accept={imageTypes.join(",")} aria-label="เลือกรูปที่จะแทรกระหว่างข้อความ" hidden multiple onChange={addImages} ref={fileInput} type="file" />
      <div className="flex flex-wrap justify-between gap-ds-2 text-ds-meta text-arn-muted">
        <p>วางเคอร์เซอร์ตรงตำแหน่งที่ต้องการ แล้วกดแทรกรูป</p>
        <p>{bio.text.length.toLocaleString("en-US")} / {maxReaderBioLength.toLocaleString("en-US")} ตัวอักษร · {bio.images.length}/{maxReaderBioImages} รูป</p>
      </div>
      {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
    </div>
  );
}

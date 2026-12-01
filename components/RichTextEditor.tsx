"use client";

import { useEffect, useId, useImperativeHandle, useRef, useState, type ChangeEvent, type ReactNode, type Ref } from "react";
import { Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
import { faAlignCenter, faAlignLeft, faAlignRight, faArrowRotateLeft, faArrowRotateRight, faBold, faEraser, faFont, faHeading, faImage, faItalic, faLink, faListOl, faListUl, faQuoteLeft, faUnderline } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import CommentEmojiPicker from "@/components/CommentEmojiPicker";
import { prepareInlineImage } from "@/data/inline-image";
import { cleanReaderBioMarkup, maxImageCaptionLength, maxReaderBioImages, maxReaderBioLength, readerBioHtml, readerBioImageHtml, readRichTextLink, richTextFaces, type ReaderBio, type ReaderBioImage } from "@/data/reader-preferences";
import { proseInsertMarkup } from "@/data/writer-prose-document";
import styles from "./RichTextEditor.module.css";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const proseSans = Noto_Sans_Thai({ subsets: ["thai", "latin"], variable: "--font-prose-sans", preload: false });
const proseSerif = Noto_Serif_Thai({ subsets: ["thai", "latin"], variable: "--font-prose-serif", preload: false });
const proseFontClasses = `${proseSans.variable} ${proseSerif.variable}`;
type FormattingTool = { label: string; icon: IconDefinition; command: string; value?: string };

const textTools = [
  { label: "ตัวหนา", icon: faBold, command: "bold" },
  { label: "ตัวเอียง", icon: faItalic, command: "italic" },
  { label: "ขีดเส้นใต้", icon: faUnderline, command: "underline" },
];
const listTools = [
  { label: "รายการหัวข้อ", icon: faListUl, command: "insertUnorderedList" },
  { label: "รายการลำดับเลข", icon: faListOl, command: "insertOrderedList" },
];
const alignmentTools = [
  { label: "ชิดซ้าย", icon: faAlignLeft, command: "justifyLeft" },
  { label: "กึ่งกลาง", icon: faAlignCenter, command: "justifyCenter" },
  { label: "ชิดขวา", icon: faAlignRight, command: "justifyRight" },
];
const historyTools = [
  { label: "ย้อนกลับ", icon: faArrowRotateLeft, command: "undo" },
  { label: "ทำซ้ำ", icon: faArrowRotateRight, command: "redo" },
];
const clearFormatTool = { label: "ล้างรูปแบบตัวอักษร", icon: faEraser, command: "removeFormat" };
const headingTool = { label: "หัวข้อ", icon: faHeading, command: "formatBlock", value: "h3" };
const quoteTool = { label: "ข้อความอ้างอิง", icon: faQuoteLeft, command: "formatBlock", value: "blockquote" };
const textColors = [
  ["ขาว", "--arn-color-text-primary"], ["เขียว", "--arn-color-accent"], ["ฟ้า", "--arn-accent-cartoon"],
  ["ม่วง", "--arn-accent-fanfic"], ["ทอง", "--arn-status-warning"], ["ชมพู", "--arn-status-danger"],
];
const proseTextColors = [
  ["ขาว", "#ffffff"], ["งาช้าง", "#fff7e6"], ["เทาอ่อน", "#e2e8f0"], ["เทาเงิน", "#cbd5e1"],
  ["เทากลาง", "#94a3b8"], ["เทาเข้ม", "#64748b"], ["เทาถ่าน", "#334155"], ["ดำ", "#000000"],
  ["แดงอ่อน", "#fecaca"], ["พีช", "#fed7aa"], ["เหลืองครีม", "#fef08a"], ["เขียวอ่อน", "#bbf7d0"],
  ["มิ้นต์", "#99f6e4"], ["ฟ้าอ่อน", "#bae6fd"], ["ลาเวนเดอร์", "#ddd6fe"], ["ชมพูอ่อน", "#fbcfe8"],
  ["แดงคอรัล", "#fb7185"], ["ส้มอ่อน", "#fdba74"], ["ทองอ่อน", "#fde047"], ["เขียวมะนาว", "#bef264"],
  ["เขียวน้ำทะเล", "#5eead4"], ["ฟ้าสด", "#38bdf8"], ["ม่วงอ่อน", "#c084fc"], ["ชมพูกุหลาบ", "#f472b6"],
  ["แดงสด", "#ef4444"], ["ส้มสด", "#f97316"], ["ทอง", "#eab308"], ["เขียวสด", "#22c55e"],
  ["เขียวเทอร์ควอยซ์", "#14b8a6"], ["น้ำเงิน", "#3b82f6"], ["ม่วง", "#8b5cf6"], ["ชมพูเข้ม", "#db2777"],
  ["แดงเข้ม", "#991b1b"], ["น้ำตาลอิฐ", "#9a3412"], ["น้ำตาลทอง", "#854d0e"], ["เขียวป่า", "#166534"],
  ["เขียวน้ำทะเลเข้ม", "#115e59"], ["กรมท่า", "#1e3a8a"], ["ม่วงเข้ม", "#5b21b6"], ["เบอร์กันดี", "#831843"],
] as const;
const control = "ds-button-secondary min-h-11 gap-ds-2 px-ds-3 disabled:opacity-50";
const select = "ds-input min-h-11 max-w-full px-ds-2 text-ds-body-sm";
const iconControl = "ds-button-secondary size-11 disabled:opacity-50";

function EditorToolGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="grid min-w-0 max-w-full gap-ds-1 rounded-ds-md border border-arn-border bg-arn-surface p-ds-1">
      <span aria-hidden="true" className="px-ds-1 text-ds-meta font-medium text-arn-muted">{label}</span>
      <div className="flex min-w-0 flex-wrap items-start gap-ds-1">{children}</div>
    </div>
  );
}

export type ProseEditorControls = {
  captureCursor: () => void;
  putInsert: (slot: number, label: string, replace: boolean) => void;
  removeInsert: (slot: number) => void;
};

type ProseDocumentOptions = {
  initialHtml: string;
  controls: Ref<ProseEditorControls>;
  toolbar: ReactNode;
  panel: ReactNode;
  onEditInsert: (slot: number) => void;
  onChange: (root: HTMLDivElement, images: readonly ReaderBioImage[]) => void;
};

export function RichTextContent({ value, synopsis = false, prose = false }: { value: ReaderBio; synopsis?: boolean; prose?: boolean }) {
  const imageAlt = prose ? "ภาพประกอบเนื้อเรื่อง" : synopsis ? "รูปประกอบแนะนำเรื่อง" : undefined;
  return <div className={`${styles.document} ${synopsis || prose ? styles.synopsis : ""} ${prose ? proseFontClasses : ""} ${prose && !value.markup ? styles.plainProse : ""}`}
    dangerouslySetInnerHTML={{ __html: readerBioHtml(value, false, imageAlt, prose) }} />;
}

export default function RichTextEditor({ bio, onChange, onBusyChange, synopsis = false, prose = false, proseDocument }: {
  bio: ReaderBio;
  onChange: (bio: ReaderBio) => void;
  onBusyChange: (busy: boolean) => void;
  synopsis?: boolean;
  prose?: boolean;
  proseDocument?: ProseDocumentOptions;
}) {
  const rich = synopsis || prose;
  const colorPaletteId = useId();
  const colorTrigger = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const selection = useRef<Range | null>(null);
  const insertCursor = useRef<Range | null>(null);
  const selectedImage = useRef<HTMLElement | null>(null);
  const captionInput = useRef<HTMLInputElement>(null);
  const images = useRef(bio.images);
  const active = useRef(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [imageCaption, setImageCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [colorPaletteOpen, setColorPaletteOpen] = useState(false);
  const [lastTextColor, setLastTextColor] = useState("var(--arn-color-text-primary)");
  const imageAlt = prose ? "ภาพประกอบเนื้อเรื่อง" : synopsis ? "รูปประกอบแนะนำเรื่อง" : "รูปประกอบแนะนำตัว";
  const [initialContent] = useState(() => ({
    __html: proseDocument?.initialHtml ?? readerBioHtml(bio, true, imageAlt, prose),
  }));

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    if (selectedImageIndex !== null) captionInput.current?.scrollIntoView({ block: "nearest" });
  }, [selectedImageIndex]);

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
    if (proseDocument) {
      proseDocument.onChange(root, images.current);
      return;
    }
    const nextImages: ReaderBioImage[] = [];
    const markup = cleanReaderBioMarkup(root, index => {
      const image = images.current[index];
      if (!image || nextImages.length >= maxReaderBioImages) return -1;
      return nextImages.push(image) - 1;
    }, rich);
    onChange({ text: root.innerText.trim(), images: nextImages, markup });
  }

  useImperativeHandle(proseDocument?.controls ?? null, () => ({
    captureCursor() {
      rememberSelection();
      insertCursor.current = selection.current?.cloneRange() ?? null;
    },
    putInsert(slot, label, replace) {
      if (replace) {
        const marker = editor.current?.querySelector<HTMLElement>(`[data-prose-insert="${slot}"]`);
        if (marker) {
          marker.textContent = label;
          marker.focus();
        }
      } else {
        selection.current = insertCursor.current;
        const range = restoreSelection();
        if (!range) return;
        range.collapse(false);
        const markup = proseInsertMarkup(slot, label);
        if (!document.execCommand("insertHTML", false, markup)) {
          const fragment = range.createContextualFragment(markup);
          const marker = fragment.lastChild;
          range.insertNode(fragment);
          if (marker) range.setStartAfter(marker);
          range.collapse(true);
        }
        rememberSelection();
      }
      sync();
    },
    removeInsert(slot) {
      const marker = editor.current?.querySelector<HTMLElement>(`[data-prose-insert="${slot}"]`);
      if (!marker) return;
      const range = document.createRange();
      range.setStartBefore(marker);
      range.collapse(true);
      marker.remove();
      selection.current = range;
      restoreSelection();
      rememberSelection();
      sync();
    },
  }));

  function openInsert(target: EventTarget | null) {
    if (!proseDocument || !(target instanceof Element)) return false;
    const insert = target.closest<HTMLElement>("[data-prose-insert]");
    if (!insert) return false;
    proseDocument.onEditInsert(Number(insert.dataset.proseInsert));
    return true;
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

  function selectImage(image: HTMLElement | null) {
    selectedImage.current?.removeAttribute("data-selected");
    selectedImage.current = image;
    image?.setAttribute("data-selected", "true");
    const index = image ? Number(image.dataset.bioImage) : null;
    setSelectedImageIndex(index);
    setImageCaption(index === null ? "" : images.current[index]?.caption ?? "");
  }

  function changeImageCaption(value: string) {
    if (selectedImageIndex === null || !editor.current?.contains(selectedImage.current)) return;
    const image = images.current[selectedImageIndex];
    const caption = value.trim();
    images.current[selectedImageIndex] = { ...image, caption: caption || undefined };
    const preview = selectedImage.current?.querySelector<HTMLElement>("[data-image-caption]");
    if (preview) {
      preview.textContent = caption;
      preview.hidden = !caption;
    }
    setImageCaption(value);
    sync();
  }

  function closeImageCaption() {
    selectImage(null);
    restoreSelection();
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
    if (prose) {
      const range = document.createRange();
      range.setStartBefore(image);
      range.collapse(true);
      image.remove();
      selection.current = range;
      restoreSelection();
    } else if (rich) {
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
    const results = await Promise.allSettled(candidates.slice(0, remaining).map((file) => prepareInlineImage(file)));
    if (!active.current) return;
    selection.current = insertionPoint;
    const range = restoreSelection();
    if (range) {
      range.collapse(false);
      let firstImageIndex: number | undefined;
      for (const result of results) {
        if (result.status === "rejected") continue;
        const index = images.current.length;
        images.current = [...images.current, result.value];
        firstImageIndex ??= index;
        const html = readerBioImageHtml(result.value, index, true, imageAlt, prose);
        if (!rich || !document.execCommand("insertHTML", false, html)) {
          const fragment = range.createContextualFragment(html);
          const node = fragment.firstChild;
          if (!node) continue;
          range.insertNode(fragment);
          range.setStartAfter(node);
          range.collapse(true);
        }
      }
      rememberSelection();
      sync();
      if (prose && firstImageIndex !== undefined) {
        selectImage(editor.current?.querySelector<HTMLElement>(`[data-bio-image="${firstImageIndex}"]`) ?? null);
      }
    }
    if (results.some(result => result.status === "rejected")) notices.push("เปิดบางรูปไม่ได้ กรุณาเลือกไฟล์อื่น");
    setError(notices.join(" · "));
    setBusy(false);
    onBusyChange(false);
  }

  function renderFormatTools(tools: readonly FormattingTool[]) {
    return tools.map(({ label, icon, command, value }) => (
      <button aria-label={label} className={iconControl} key={command} onMouseDown={event => event.preventDefault()}
        onClick={() => format(command, value)} title={label} type="button">
        <FontAwesomeIcon aria-hidden="true" icon={icon} />
      </button>
    ));
  }

  const paragraphSelect = (
    <select aria-label="รูปแบบย่อหน้า" className={prose ? `${select} w-24` : select} value="" onChange={event => format("formatBlock", event.target.value)}>
      <option value="" disabled>ย่อหน้า</option>
      <option value="p">ข้อความปกติ</option>
      <option value="h3">หัวข้อ</option>
      <option value="h4">หัวข้อย่อย</option>
      {!prose && <option value="blockquote">ข้อความอ้างอิง</option>}
    </select>
  );
  const sizeSelect = (
    <select aria-label="ขนาดตัวอักษร" className={prose ? `${select} max-sm:w-16` : select} value="" onChange={event => format("fontSize", event.target.value)}>
      <option value="" disabled>{prose ? "ขนาด" : "ขนาดตัวอักษร"}</option>
      {[[2, 13], [3, 15], [4, 18], [5, 24], [6, 32]].map(([size, pixels]) => <option key={size} value={size}>{pixels} px</option>)}
    </select>
  );
  const colorSelect = (
    <select aria-label="สีตัวอักษร" className={select} value="" onChange={event => {
      const color = getComputedStyle(editor.current ?? document.documentElement).getPropertyValue(event.target.value).trim();
      if (color) format("foreColor", color);
    }}>
      <option value="" disabled>สีตัวอักษร</option>
      {textColors.map(([label, token]) => <option key={token} value={token}>{label}</option>)}
    </select>
  );
  const insertTools = (
    <>
      {rich && <button className={prose ? iconControl : control} aria-label="แทรกลิงก์" title="แทรกลิงก์" aria-expanded={linkOpen} onClick={() => { rememberSelection(); setLinkOpen(!linkOpen); }} type="button">
        <FontAwesomeIcon aria-hidden="true" icon={faLink} />{!prose && "แทรกลิงก์"}
      </button>}
      <button className={prose ? iconControl : control} aria-label={busy ? "กำลังเตรียมรูป" : "แทรกรูป"} title="แทรกรูป" disabled={busy || bio.images.length >= maxReaderBioImages} onClick={() => { rememberSelection(); fileInput.current?.click(); }} type="button">
        <FontAwesomeIcon aria-hidden="true" icon={faImage} />{!prose && (busy ? "กำลังเตรียมรูป…" : "แทรกรูป")}
      </button>
      {(!synopsis || prose) && <CommentEmojiPicker onInsert={insertText} showLabel={!prose} inline />}
      {proseDocument?.toolbar}
      {!prose && selectedImageIndex !== null && <button className="ds-button-secondary min-h-11 px-ds-3" onClick={removeImage} type="button">นำรูปที่เลือกออก</button>}
    </>
  );

  return (
    <div className="space-y-ds-2">
      <div className="overflow-hidden rounded-ds-md border border-arn-border-strong bg-arn-surface">
        <div aria-label={prose ? "จัดรูปแบบเนื้อเรื่อง" : synopsis ? "เครื่องมือแก้ไขเนื้อหาแนะนำเรื่อง" : "เครื่องมือแก้ไขแนะนำตัว"}
          className={`flex flex-wrap items-start border-b border-arn-border bg-arn-raised p-ds-2 ${prose ? "gap-ds-2" : "gap-ds-1"}`} role="group">
          {prose ? (
            <>
              <EditorToolGroup label="ตัวอักษร">
                <select aria-label="แบบอักษร" className={`${select} w-32 max-sm:w-[6.5rem]`} value="" onChange={event => format("fontName", event.target.value)}>
                  <option value="" disabled>แบบอักษร</option>
                  {richTextFaces.map((face) => <option key={face}>{face}</option>)}
                </select>
                {sizeSelect}
                <button ref={colorTrigger} type="button" className={iconControl} aria-label="สีตัวอักษร" title="สีตัวอักษร"
                  aria-expanded={colorPaletteOpen} aria-controls={colorPaletteId} onMouseDown={event => event.preventDefault()}
                  onClick={() => { rememberSelection(); setColorPaletteOpen((open) => !open); }}>
                  <span className="grid justify-items-center gap-1">
                    <FontAwesomeIcon icon={faFont} aria-hidden="true" />
                    <span className="h-1 w-4 rounded-full border border-arn-border-strong" style={{ backgroundColor: lastTextColor }} />
                  </span>
                </button>
                {renderFormatTools([...textTools, clearFormatTool])}
              </EditorToolGroup>
              <EditorToolGroup label="ย่อหน้า">
                {paragraphSelect}
                {renderFormatTools([...alignmentTools, ...listTools, quoteTool])}
              </EditorToolGroup>
              <EditorToolGroup label="แทรก">{insertTools}</EditorToolGroup>
              <EditorToolGroup label="ประวัติการแก้ไข">{renderFormatTools(historyTools)}</EditorToolGroup>
            </>
          ) : (
            <>
              {rich && <>
                {paragraphSelect}
                {sizeSelect}
                {colorSelect}
                <select aria-label="จัดแนวข้อความ" className={select} value="" onChange={event => format(event.target.value)}>
                  <option value="" disabled>จัดแนว</option>
                  {alignmentTools.map(({ command, label }) => <option key={command} value={command}>{label}</option>)}
                </select>
              </>}
              {renderFormatTools(rich
                ? [...textTools, ...listTools, ...historyTools, clearFormatTool]
                : [headingTool, ...textTools, listTools[0]])}
              {insertTools}
            </>
          )}
        </div>
        {prose && <div id={colorPaletteId} role="group" aria-label="ชุดสีตัวอักษร" hidden={!colorPaletteOpen}
          className="border-b border-arn-border bg-arn-surface p-ds-2"
          onKeyDown={event => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            setColorPaletteOpen(false);
            colorTrigger.current?.focus();
          }}>
          {colorPaletteOpen && <div className="grid w-fit max-w-full grid-cols-[repeat(5,minmax(0,2.75rem))] sm:grid-cols-[repeat(8,2.75rem)]">
            {proseTextColors.map(([label, color], index) => (
              <button key={color} type="button" title={label} aria-label={label} autoFocus={index === 0}
                className="ds-focus grid aspect-square place-items-center rounded-ds-sm hover:bg-arn-raised"
                onClick={() => {
                  format("foreColor", color);
                  setLastTextColor(color);
                  setColorPaletteOpen(false);
                }}>
                <span className="size-8 max-w-full rounded-ds-sm border border-arn-border-strong" style={{ backgroundColor: color }} />
              </button>
            ))}
          </div>}
        </div>}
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
        {proseDocument?.panel}
        {prose && selectedImageIndex !== null && (
          <div className="flex flex-wrap items-end gap-ds-2 border-b border-arn-border bg-arn-surface p-ds-2">
            <label className="grid min-w-0 flex-1 basis-48 gap-ds-1 text-ds-body-sm">
              คำบรรยายภาพ <span className="sr-only">ไม่บังคับ</span>
              <input ref={captionInput} className={select} value={imageCaption} maxLength={maxImageCaptionLength} placeholder="เว้นว่างได้"
                onChange={event => changeImageCaption(event.target.value)} onKeyDown={event => {
                  if (event.key === "Enter") { event.preventDefault(); closeImageCaption(); }
                }} />
            </label>
            <button type="button" className={control} onClick={removeImage}>นำรูปออก</button>
            <button type="button" className={control} onClick={closeImageCaption}>เสร็จ</button>
          </div>
        )}
        <div className="bg-arn-canvas p-ds-2 sm:p-ds-4">
          <div
            aria-label={prose ? "เขียนเนื้อเรื่อง" : synopsis ? "เขียนแนะนำเรื่อง" : "เอกสารแนะนำตัว"}
            aria-multiline="true"
            className={`${styles.document} ${styles.editor} ${rich ? styles.synopsis : ""} ${prose ? `${styles.proseEditor} ${proseFontClasses}` : ""}`}
            contentEditable
            dangerouslySetInnerHTML={initialContent}
            onClick={event => {
              if (openInsert(event.target)) {
                selectImage(null);
                return;
              }
              if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
              selectImage(event.target instanceof Element ? event.target.closest<HTMLElement>("[data-bio-image]") : null);
            }}
            onDrop={event => event.preventDefault()}
            onInput={() => { sync(); rememberSelection(); }}
            onKeyDown={event => {
              if ((event.key === "Enter" || event.key === " ") && openInsert(event.target)) {
                event.preventDefault();
                return;
              }
              if ((event.key === "Enter" || event.key === " ") && event.target instanceof HTMLElement && event.target.hasAttribute("data-captioned-image")) {
                event.preventDefault();
                selectImage(event.target);
                return;
              }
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
        <p>{proseDocument ? "วางเคอร์เซอร์ในเรื่อง แล้วเลือกสิ่งที่จะแทรก" : "วางเคอร์เซอร์ตรงตำแหน่งที่ต้องการ แล้วกดแทรกรูป"}</p>
        <p>{bio.text.length.toLocaleString("en-US")} / {maxReaderBioLength.toLocaleString("en-US")} ตัวอักษร · {bio.images.length}/{maxReaderBioImages} รูป</p>
      </div>
      {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
    </div>
  );
}

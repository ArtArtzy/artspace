"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";
import { prepareInlineImage } from "@/data/inline-image";
import { maxWriterComicPages, type WriterComicPage } from "@/data/writer-comic-pages";

const acceptedTypes = ["image/webp", "image/png", "image/jpeg"];

export default function WriterComicEditor({ pages, onChange, onBusyChange }: {
  pages: WriterComicPage[];
  onChange: (pages: WriterComicPage[]) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<{ index: number; replace: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isFull = pages.length >= maxWriterComicPages;

  function chooseImages(index = pages.length, replace = false) {
    const picker = input.current;
    if (!picker) return;
    uploadTarget.current = { index, replace };
    picker.multiple = !replace;
    picker.click();
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    const { index, replace } = uploadTarget.current ?? { index: pages.length, replace: false };
    uploadTarget.current = null;
    event.currentTarget.value = "";
    if (!files.length) return;
    setError("");
    if (replace && files.length !== 1) {
      setError("เลือกรูปใหม่หนึ่งรูปเพื่อแทนที่หน้านี้");
      return;
    }
    if (!replace && pages.length + files.length > maxWriterComicPages) {
      setError(`เพิ่มได้สูงสุด ${maxWriterComicPages} หน้าต่อตอน`);
      return;
    }
    if (files.some((file) => !acceptedTypes.includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError("เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 10 MB ต่อรูป");
      return;
    }
    setBusy(true);
    onBusyChange(true);
    try {
      const added: WriterComicPage[] = [];
      for (const file of files) added.push(await prepareInlineImage(file, 1600, 0.78));
      onChange([...pages.slice(0, index), ...added, ...pages.slice(index + Number(replace))]);
    } catch {
      setError("เปิดรูปที่เลือกไม่ได้ กรุณาตรวจสอบไฟล์แล้วลองอีกครั้ง");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  function move(index: number, direction: number) {
    const ordered = [...pages];
    [ordered[index], ordered[index + direction]] = [ordered[index + direction], ordered[index]];
    onChange(ordered);
  }

  return (
    <fieldset disabled={busy} className="grid min-w-0 gap-ds-3">
      <legend className="mb-ds-2 text-ds-body font-medium">หน้าการ์ตูน ({pages.length} หน้า)</legend>
      <input ref={input} type="file" accept={acceptedTypes.join(",")} multiple hidden onChange={upload} />
      {pages.length > 0 && (
        <ol className="grid min-w-0 gap-ds-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page, index) => (
            <li key={index} className="grid min-w-0 content-start gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
              <div className="flex flex-wrap items-center justify-between gap-ds-1">
                <h3 className="text-ds-body-sm font-medium">หน้า {index + 1}</h3>
                <button type="button" aria-label={`แทรกรูปก่อนหน้านี้ (หน้า ${index + 1})`}
                  className="ds-button-secondary min-h-11 px-ds-2 text-ds-meta disabled:opacity-50"
                  disabled={isFull} onClick={() => chooseImages(index)}>แทรกรูปก่อนหน้านี้</button>
              </div>
              <Image src={page.src} alt={page.alt || page.caption || `ภาพการ์ตูนหน้า ${index + 1}`} width={page.width} height={page.height}
                sizes="(min-width: 1024px) 290px, (min-width: 640px) 45vw, 90vw" unoptimized={page.src.startsWith("data:")}
                className="mx-auto h-auto max-h-80 w-auto max-w-full rounded-ds-sm object-contain" />
              <div className="flex flex-wrap gap-ds-1">
                <button type="button" aria-label={`เปลี่ยนรูปหน้า ${index + 1}`} className="ds-button-secondary min-h-11 px-ds-2 text-ds-meta"
                  onClick={() => chooseImages(index, true)}>เปลี่ยนรูป</button>
                <button type="button" aria-label={`เลื่อนหน้า ${index + 1} ขึ้น`} className="ds-button-secondary min-h-11 px-ds-2 text-ds-meta disabled:opacity-50"
                  disabled={index === 0} onClick={() => move(index, -1)}>เลื่อนขึ้น</button>
                <button type="button" aria-label={`เลื่อนหน้า ${index + 1} ลง`} className="ds-button-secondary min-h-11 px-ds-2 text-ds-meta disabled:opacity-50"
                  disabled={index === pages.length - 1} onClick={() => move(index, 1)}>เลื่อนลง</button>
                <button type="button" aria-label={`ลบหน้า ${index + 1}`} className="ds-button-secondary min-h-11 px-ds-2 text-ds-meta"
                  onClick={() => onChange(pages.filter((_, itemIndex) => itemIndex !== index))}>ลบหน้า</button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {!pages.length && <p className="text-ds-body-sm text-arn-muted">ยังไม่มีรูปในตอนนี้</p>}
      <div className="flex flex-wrap items-center gap-ds-2">
        <button type="button" aria-describedby="comic-upload-help" className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm disabled:opacity-50"
          disabled={isFull} onClick={() => chooseImages()}>{pages.length ? "เพิ่มรูปท้ายตอน" : "เพิ่มรูปการ์ตูน"}</button>
        <p id="comic-upload-help" className="text-ds-meta text-arn-muted">เลือกหลายรูปได้ รองรับ JPG, PNG และ WebP</p>
      </div>
      {busy && <p role="status" className="text-ds-body-sm text-arn-muted">กำลังเตรียมรูป…</p>}
      {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
    </fieldset>
  );
}

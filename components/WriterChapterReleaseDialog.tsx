"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { parseChapterReleaseTime } from "@/data/writer-chapter-publications";
import { setWriterChapterRelease } from "@/data/writer-drafts";

export type WriterChapterReleaseRequest =
  | { number: number; title: string; action: "release" | "cancel" | "withdraw"; scheduledAt?: number }
  | { numbers: readonly number[]; action: "release" };

export default function WriterChapterReleaseDialog({ storyId, request, storyPaused, onClose, onApplied }: {
  storyId: string; request: WriterChapterReleaseRequest; storyPaused: boolean; onClose: () => void; onApplied: (message: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { action } = request;
  const scheduledAt = "scheduledAt" in request ? request.scheduledAt : undefined;
  const multiple = "numbers" in request;
  const count = multiple ? request.numbers.length : 1;
  const [timing, setTiming] = useState(scheduledAt ? "later" : "now");
  const [error, setError] = useState("");
  const isRelease = action === "release";
  const headline = action === "cancel" ? "ยกเลิกกำหนดการ" : action === "withdraw" ? "ยุติการเผยแพร่" : scheduledAt ? "จัดการกำหนดการ"
    : multiple ? "เผยแพร่ทุกตอนที่พร้อม" : "เผยแพร่ตอน";
  const initialDateTime = scheduledAt ? new Date(scheduledAt + 7 * 60 * 60 * 1000).toISOString() : "";

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let release: "now" | "cancel" | "withdraw" | number = action === "release" ? "now" : action;
    if (isRelease && timing === "later") {
      const form = new FormData(event.currentTarget);
      release = parseChapterReleaseTime(String(form.get("date")), String(form.get("time")));
    }
    try {
      setWriterChapterRelease(storyId, multiple ? request.numbers : request.number, release);
      if (multiple) {
        const result = timing === "later" ? "ตั้งกำหนดการแล้ว" : storyPaused ? "บันทึกสถานะเผยแพร่แล้ว" : "เผยแพร่แล้ว";
        onApplied(`${result} ${count.toLocaleString("th-TH")} ตอน`);
      }
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof DOMException ? "บันทึกสถานะไม่สำเร็จ กรุณาลองอีกครั้ง" : error instanceof Error ? error.message : "บันทึกสถานะไม่สำเร็จ");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="chapter-release-title" onClose={onClose}
      className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6">
      <form className="grid gap-ds-4" onSubmit={submit}>
        <header className="grid gap-ds-1">
          <h2 id="chapter-release-title" className="text-ds-h2">{headline}</h2>
          {multiple ? (
            <p className="break-words text-ds-body-sm text-arn-muted">
              {count.toLocaleString("th-TH")} ตอนพร้อมเผยแพร่ · ตอนที่ {request.numbers.slice(0, 6).join(", ")}{count > 6 && ` และอีก ${count - 6} ตอน`}
            </p>
          ) : <p className="break-words text-ds-body-sm text-arn-muted">ตอนที่ {request.number}{request.title && ` · ${request.title}`}</p>}
        </header>
        {isRelease && storyPaused && <p className="text-ds-body-sm text-arn-muted">เรื่องกำลังพักการเผยแพร่ ตอนที่บันทึกจะยังไม่เปิดให้ผู้อ่านเข้าถึงจนกว่าจะเปิดเผยแพร่ทั้งเรื่องอีกครั้ง</p>}
        {isRelease ? (
          <fieldset className="grid gap-ds-2">
            <legend className="mb-ds-2 text-ds-body-sm font-medium">ต้องการเผยแพร่เมื่อไร</legend>
            {[{ value: "now", label: "เผยแพร่ทันที" }, { value: "later", label: "ตั้งกำหนดการ" }].map(({ value, label }) => (
              <label key={value} className="flex min-h-11 items-center gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface px-ds-3 text-ds-body-sm">
                <input type="radio" name="release-timing" value={value} checked={timing === value} onChange={() => { setTiming(value); setError(""); }} className="ds-focus accent-arn-accent" />
                {label}
              </label>
            ))}
            <div className={timing === "later" ? "grid gap-ds-2 sm:grid-cols-2" : "hidden"}>
              <label className="grid min-w-0 gap-ds-1 text-ds-body-sm">วันที่<input type="date" name="date" required={timing === "later"} defaultValue={initialDateTime.slice(0, 10)} className="ds-input min-h-11 w-full min-w-0 px-ds-2" /></label>
              <label className="grid min-w-0 gap-ds-1 text-ds-body-sm">เวลา<input type="time" name="time" required={timing === "later"} defaultValue={initialDateTime.slice(11, 16)} className="ds-input min-h-11 w-full min-w-0 px-ds-2" /></label>
              <p className="text-ds-meta text-arn-muted sm:col-span-2">{multiple ? "ทุกตอนในรายการจะเผยแพร่พร้อมกัน · " : ""}เวลาไทย (UTC+7)</p>
            </div>
          </fieldset>
        ) : <p className="text-ds-body text-arn-muted">{action === "cancel" ? "ตอนนี้จะไม่เผยแพร่ตามเวลาที่ตั้งไว้ และยังเก็บไว้ให้แก้ไขได้" : "ตอนนี้จะถูกนำออกจากหน้าผู้อ่าน โดยยังเก็บเนื้อหาไว้ในหน้าผู้เขียน"}</p>}
        {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-ds-2">
          <button type="button" className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" onClick={() => dialog.current?.close()}>กลับ</button>
          <button type="submit" className="ds-button-primary min-h-11 px-ds-3 text-ds-body-sm">{isRelease ? timing === "later" ? "บันทึกกำหนดการ" : "ยืนยันเผยแพร่ทันที" : `ยืนยัน${headline}`}</button>
        </div>
      </form>
    </dialog>
  );
}

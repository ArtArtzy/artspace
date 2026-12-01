"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { setWriterStoryPublicationPaused } from "@/data/writer-drafts";

export default function WriterStoryPublicationDialog({ storyId, title, pause, onClose, onApplied }: {
  storyId: string; title: string; pause: boolean; onClose: () => void; onApplied: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const heading = pause ? "พักการเผยแพร่ทั้งเรื่อง" : "เปิดเผยแพร่ทั้งเรื่องอีกครั้ง";

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setWriterStoryPublicationPaused(storyId, pause);
      onApplied();
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof DOMException ? "บันทึกสถานะไม่สำเร็จ กรุณาลองอีกครั้ง" : error instanceof Error ? error.message : "บันทึกสถานะไม่สำเร็จ");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="story-publication-dialog-title" onClose={onClose}
      className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6">
      <form onSubmit={submit} className="grid gap-ds-4">
        <header className="grid gap-ds-1">
          <h2 id="story-publication-dialog-title" className="text-ds-h2">{heading}</h2>
          <p className="break-words text-ds-body-sm text-arn-muted">{title}</p>
        </header>
        <p className="text-ds-body text-arn-muted">{pause
          ? "ผู้อ่านจะเปิดเรื่องและทุกตอนระหว่างพักไม่ได้ เนื้อหา สถานะรายตอน และกำหนดการจะยังเก็บไว้"
          : "ผู้อ่านจะกลับมาอ่านตอนที่เผยแพร่แล้วได้ รวมถึงตอนที่ถึงกำหนดระหว่างพัก ส่วนฉบับร่างยังอยู่ในหน้าผู้เขียน"}</p>
        {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-ds-2">
          <button type="button" className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" onClick={() => dialog.current?.close()}>กลับ</button>
          <button type="submit" className="ds-button-primary min-h-11 px-ds-3 text-ds-body-sm">{pause ? "ยืนยันพักทั้งเรื่อง" : "ยืนยันเปิดเผยแพร่"}</button>
        </div>
      </form>
    </dialog>
  );
}

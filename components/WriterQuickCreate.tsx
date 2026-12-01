"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { faCheck, faLock, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getWriterIdentities, readPostingIdentityId, type WriterIdentity } from "@/data/reader-profile";
import { saveWriterDraft, type WriterDraft } from "@/data/writer-drafts";
import { fanficTitleHelp, hasFanficSource } from "@/data/writer-fanfic-title";
import { writerStoryFormats, writerStoryTypes } from "./writerStoryOptions";

const choiceClass = "relative flex min-w-0 cursor-pointer items-center rounded-ds-md border border-arn-border-strong bg-arn-surface p-ds-2 hover:border-arn-accent has-[:checked]:border-arn-accent has-[:checked]:bg-arn-accent/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-arn-accent";

export default function WriterQuickCreate({ writers, onClose, onCreated }: {
  writers: WriterIdentity[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<WriterDraft["mode"]>("novel");
  const [format, setFormat] = useState<NonNullable<WriterDraft["format"]>>("prose");
  const [writerId, setWriterId] = useState(() => readPostingIdentityId());
  const [error, setError] = useState("");
  const writer = writers.length === 1 ? writers[0] : writers.find(({ id }) => id === writerId);

  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal(); }, []);

  function createStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentWriter = getWriterIdentities().find(({ id }) => id === writer?.id);
    if (!currentWriter) { setError("กรุณาเลือกนามปากกา"); return; }

    const title = String(new FormData(event.currentTarget).get("title") ?? "");
    if (mode === "fanfic" && !hasFanficSource(title)) {
      setError(fanficTitleHelp);
      titleInput.current?.focus();
      return;
    }
    const draft = {
      id: crypto.randomUUID(), title, penNameId: currentWriter.id, penName: currentWriter.name,
      description: "", cover: "", category: "", secondaryCategories: [], tags: [], createdAt: new Date().toISOString(),
    };
    try {
      saveWriterDraft(mode === "cartoon" ? { ...draft, mode } : { ...draft, mode, format });
    } catch {
      setError("สร้างเรื่องไม่สำเร็จ กรุณาลองอีกครั้ง");
      return;
    }
    dialog.current?.close();
    onCreated();
  }

  return (
    <dialog ref={dialog} id="writer-quick-create" aria-labelledby="writer-quick-create-title" onClose={onClose}
      className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-ds-lg border-arn-border-strong bg-arn-raised p-ds-4 text-arn-text backdrop:bg-black/65 sm:p-ds-5">
      <div className="mb-ds-3 flex items-center justify-between gap-ds-2">
        <h2 id="writer-quick-create-title" className="text-ds-h2">สร้างเรื่องใหม่</h2>
        <button type="button" aria-label="ปิด" className="ds-button-secondary grid h-11 w-11 shrink-0 place-items-center" onClick={() => dialog.current?.close()}>
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <form className="grid gap-ds-4" onSubmit={createStory}>
        <fieldset className="min-w-0">
          <legend className="mb-ds-2 text-ds-body font-semibold">ประเภทเรื่อง</legend>
          <div className="grid grid-cols-3 gap-ds-2">
            {writerStoryTypes.map((item) => (
              <label key={item.id} className={`${choiceClass} min-h-[68px] flex-col justify-center gap-ds-1 text-center text-ds-body-sm font-semibold`}>
                <input className="sr-only" type="radio" name="mode" value={item.id} checked={mode === item.id} onChange={() => setMode(item.id)} />
                <FontAwesomeIcon icon={item.icon} className="h-5 w-5" aria-hidden="true" />
                {item.title}
                {mode === item.id && <FontAwesomeIcon icon={faCheck} className="absolute right-ds-2 top-ds-2 h-3 w-3 text-arn-accent" aria-hidden="true" />}
              </label>
            ))}
          </div>
        </fieldset>
        {mode !== "cartoon" && <fieldset className="min-w-0">
          <legend className="mb-ds-2 text-ds-body font-semibold">รูปแบบการเล่าเรื่อง</legend>
          <div className="grid grid-cols-2 gap-ds-2">
            {writerStoryFormats.map((item) => (
              <label key={item.id} className={`${choiceClass} gap-ds-2`}>
                <input type="radio" name="format" value={item.id} className="h-4 w-4 shrink-0 accent-arn-accent" checked={format === item.id} onChange={() => setFormat(item.id)} />
                <span><span className="block text-ds-body-sm font-semibold">{item.title}</span><span className="block text-ds-caption text-arn-muted">{item.description}</span></span>
              </label>
            ))}
          </div>
        </fieldset>}
        <div className="grid gap-ds-1">
          <label htmlFor="quick-story-title" className="text-ds-body font-semibold">ชื่อเรื่อง <span className="text-ds-meta font-normal text-arn-muted">{mode === "fanfic" ? "*" : "ไม่บังคับ"}</span></label>
          <input ref={titleInput} id="quick-story-title" name="title" required={mode === "fanfic"} maxLength={150} placeholder="ตั้งชื่อเรื่อง" aria-describedby="quick-story-title-help" className="ds-input min-h-11 w-full px-ds-3 text-ds-body-sm" />
          <p id="quick-story-title-help" className="text-ds-caption text-arn-muted">{mode === "fanfic" ? fanficTitleHelp : "ตั้งชื่อภายหลังได้"}</p>
        </div>
        <div className="flex min-w-0 items-center gap-ds-2">
          {writer && <Image src={writer.avatar} alt="" width={28} height={28} unoptimized={writer.avatar.startsWith("data:")} className="h-7 w-7 shrink-0 rounded-full object-cover" />}
          {writers.length > 1 ? <>
            <label htmlFor="quick-story-writer" className="shrink-0 text-ds-body-sm font-semibold">นามปากกา</label>
            <select id="quick-story-writer" value={writer?.id ?? ""} required onChange={(event) => { setWriterId(event.target.value); setError(""); }} className="ds-input min-h-11 min-w-0 flex-1 px-ds-2 text-ds-body-sm">
              <option value="">เลือกนามปากกา</option>
              {writers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </> : <><span className="shrink-0 text-ds-body-sm font-semibold">นามปากกา</span>{writer ? <span className="min-w-0 break-words text-ds-body-sm">{writer.name}</span> : <Link className="text-ds-body-sm text-arn-accent-soft" href="/profile#profile-pen-names">สร้างนามปากกา</Link>}</>}
        </div>
        {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
        <footer className="flex flex-wrap items-center justify-end gap-ds-2 border-t border-arn-border pt-ds-3">
          <p className="mr-auto flex items-center gap-ds-2 text-ds-caption text-arn-muted"><FontAwesomeIcon icon={faLock} aria-hidden="true" /> เรื่องนี้จะยังไม่เผยแพร่</p>
          <button type="button" className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" onClick={() => dialog.current?.close()}>ยกเลิก</button>
          <button type="submit" disabled={!writers.length} className="ds-button-primary min-h-11 rounded-full px-ds-4 text-ds-body-sm disabled:opacity-50">สร้างเรื่อง</button>
        </footer>
      </form>
    </dialog>
  );
}

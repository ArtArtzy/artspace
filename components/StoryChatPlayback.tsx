"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { faCheck, faChevronDown, faComments, faForwardStep, faList, faPause, faPlay, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { WriterChatMessage, WriterChatTheme } from "@/data/writer-chat";
import { WriterChatAttachment } from "./WriterChatAttachments";
import styles from "./WriterChapterChat.module.css";

const previewControl = "ds-button-secondary min-h-11 gap-ds-2 rounded-full px-ds-3 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50";
const readingControl = "ds-button-secondary min-h-11 gap-ds-2 rounded-full px-ds-2 text-ds-body-sm disabled:cursor-not-allowed disabled:opacity-50 sm:px-ds-3";

export default function StoryChatPlayback({ characters, messages, chapterTitle, chatTheme, outgoing, textSize }: {
  characters: readonly { name: string; image?: string }[];
  messages: readonly WriterChatMessage[];
  chapterTitle: string;
  chatTheme: WriterChatTheme;
  outgoing?: string;
  textSize?: string;
}) {
  const id = useId();
  const transcript = useRef<HTMLOListElement>(null);
  const senders = [...new Set(messages.map(({ speaker }) => speaker.trim()).filter(Boolean))];
  const participants = senders.length ? senders : [...new Set(characters.map(({ name }) => name.trim()).filter(Boolean))];
  const [visibleCount, setVisibleCount] = useState(1);
  const [playbackRun, setPlaybackRun] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [slowPlayback, setSlowPlayback] = useState(true);
  const [readingOptionsOpen, setReadingOptionsOpen] = useState(false);
  const visible = showAll ? messages.length : Math.min(visibleCount, messages.length);
  const hasNext = visible < messages.length;
  const currentMessage = messages[visible - 1];

  useEffect(() => {
    if (!playing || !hasNext || !currentMessage) return;
    const readingTime = 1500 + currentMessage.text.trim().length * 65;
    const delay = Math.max(readingTime, currentMessage.media ? 3500 : 0) * (slowPlayback ? 1.75 : 1);
    const timer = window.setTimeout(() => {
      setVisibleCount(visible + 1);
      if (visible + 1 === messages.length) setPlaying(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [currentMessage, hasNext, messages.length, playing, slowPlayback, visible]);

  useEffect(() => {
    const list = transcript.current;
    const latest = list?.lastElementChild;
    if (!list || !latest) return;
    if (showAll || visible <= 1) list.scrollTop = 0;
    else {
      const latestTop = list.scrollTop + latest.getBoundingClientRect().top - list.getBoundingClientRect().top;
      list.scrollTop = Math.min(latestTop, list.scrollHeight - list.clientHeight);
    }
  }, [playbackRun, showAll, visible]);

  function resetPreview() {
    setPlaying(false);
    setPlaybackRun((run) => run + 1);
    setVisibleCount(1);
    setShowAll(false);
  }

  return (
    <section className="min-w-0" aria-labelledby={`${id}-heading`}>
      <div className={`${styles.chatTheme} ${styles.previewFrame}`} data-chat-theme={chatTheme}>
        <div className={styles.roomHeader}>
          <div className="flex shrink-0 items-center -space-x-2" aria-hidden="true">
            {participants.length ? participants.slice(0, 3).map((name) => {
              const image = characters.find((character) => character.name.trim() === name)?.image;
              return (
                <span key={name} className={styles.roomAvatar}>
                  {image ? <Image src={image} alt="" width={36} height={36} unoptimized className="size-full object-cover" /> : name.slice(0, 1)}
                </span>
              );
            }) : <span className={styles.roomAvatar}><FontAwesomeIcon icon={faComments} className="size-4" /></span>}
          </div>
          <h2 id={`${id}-heading`} className="min-w-0 truncate text-ds-body font-semibold" title={chapterTitle}>{chapterTitle}</h2>
        </div>
        {messages.length === 0 && <p className="grid min-h-32 place-items-center px-ds-4 py-ds-6 text-center text-ds-body-sm text-arn-muted">ยังไม่มีข้อความในตอนนี้</p>}
        <ol ref={transcript} aria-label="ข้อความในตอน" role="list" tabIndex={0} className="ds-focus grid h-[clamp(11rem,52dvh,32rem)] content-start gap-ds-1 overflow-y-auto overscroll-contain px-ds-3 py-ds-3 empty:hidden md:h-[clamp(13rem,62dvh,37rem)] md:px-ds-4">
          {messages.slice(0, visible).map((message, index) => {
            const speaker = message.speaker.trim();
            const image = characters.find(({ name }) => name === speaker)?.image;
            const isOutgoing = Boolean(speaker && speaker === outgoing);
            const sameSender = Boolean(speaker && speaker === messages[index - 1]?.speaker.trim());
            const media = message.media;
            const placement = !speaker ? "justify-self-center" : isOutgoing ? "justify-self-end" : "justify-self-start";

            const bubble = (
              <>
                {speaker && <span className={sameSender ? "sr-only" : "block break-words text-ds-meta text-arn-muted"}>{speaker}</span>}
                {media ? <WriterChatAttachment key={playbackRun} message={message} interactive /> : <span className="block whitespace-pre-wrap break-words text-ds-body" style={{ fontSize: textSize }}>{message.text || "ข้อความว่าง"}</span>}
              </>
            );
            const skin = media?.kind === "sticker" ? "border-transparent" : isOutgoing ? "border-arn-border-strong bg-arn-raised" : "border-arn-border bg-arn-soft";
            const bubbleClass = `relative min-w-0 rounded-ds-lg border py-ds-1 ${!speaker ? "border-transparent px-ds-3 text-center text-arn-muted" : `${skin} ${media ? "px-ds-1" : "px-ds-3"} text-left`}`;

            return (
              <li key={index} className={`flex max-w-[95%] min-w-0 items-start gap-ds-2 sm:max-w-[82%] ${placement} ${isOutgoing ? "flex-row-reverse" : ""} ${index > 0 && !sameSender ? "mt-ds-2" : ""}`}>
                {image && (sameSender ? <span aria-hidden="true" className="w-8 shrink-0" /> : <Image src={image} alt="" width={32} height={32} unoptimized className="h-8 w-8 shrink-0 rounded-full object-cover" />)}
                <div className={`${bubbleClass} ${!speaker || media?.kind === "sticker" ? "" : isOutgoing ? styles.outgoing : styles.incoming}`}>{bubble}</div>
              </li>
            );
          })}
        </ol>
        {messages.length > 1 && (
          <div className={styles.readingBar}>
            <div className="grid min-w-0 flex-1 gap-ds-1">
              <span className="text-ds-meta tabular-nums text-arn-muted" aria-live={playing ? "off" : "polite"}>{visible} / {messages.length} ข้อความ</span>
              <progress aria-label="ข้อความที่แสดงแล้ว" value={visible} max={messages.length} className={styles.readingProgress} />
            </div>
            <button type="button" className={`ds-button-primary min-h-11 shrink-0 gap-ds-2 rounded-full px-ds-3 text-ds-body-sm disabled:cursor-not-allowed ${styles.nextButton}`}
              disabled={!hasNext} onClick={() => { setPlaying(false); setVisibleCount(visible + 1); }}>
              {hasNext ? "ข้อความถัดไป" : "อ่านครบแล้ว"} <FontAwesomeIcon icon={hasNext ? faForwardStep : faCheck} aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        )}
      </div>
      {messages.length > 1 && (
        <div className="mx-auto mt-ds-2 grid max-w-2xl gap-ds-2">
          <div className="flex flex-wrap items-center justify-between gap-ds-2">
            <button type="button" className={readingControl} disabled={!hasNext} onClick={() => setPlaying((current) => !current)}>
              <FontAwesomeIcon icon={playing ? faPause : faPlay} aria-hidden="true" className="size-3.5" />
              {playing ? "หยุดพัก" : "เล่นอัตโนมัติ"}
            </button>
            <button type="button" className={readingControl} aria-expanded={readingOptionsOpen} aria-controls={`${id}-reading-options`} onClick={() => setReadingOptionsOpen((open) => !open)}>
              ตัวเลือกการอ่าน <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" className={`size-3 ${readingOptionsOpen ? "rotate-180" : ""}`} />
            </button>
          </div>
          <div id={`${id}-reading-options`} className={`${readingOptionsOpen ? "flex" : "hidden"} flex-wrap items-center gap-ds-2 rounded-ds-lg border border-arn-border bg-arn-surface p-ds-2`}>
            <label className="flex min-h-11 items-center gap-ds-2 text-ds-meta text-arn-muted">
              ความเร็ว
              <select className="ds-input min-h-11 rounded-full px-ds-2 text-ds-body-sm" value={slowPlayback ? "slow" : "normal"} onChange={(event) => setSlowPlayback(event.target.value === "slow")}>
                <option value="slow">อ่านสบาย</option>
                <option value="normal">ปกติ</option>
              </select>
            </label>
            <div className="flex flex-wrap gap-ds-2 md:ml-auto">
              <button type="button" className={previewControl} disabled={!hasNext} onClick={() => { setPlaying(false); setShowAll(true); }}>
                <FontAwesomeIcon icon={faList} aria-hidden="true" className="size-3.5" /> แสดงทั้งหมด
              </button>
              <button type="button" className={previewControl} disabled={visible <= 1 && !playing} onClick={resetPreview}>
                <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" className="size-3.5" /> กลับไปต้นแชต
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

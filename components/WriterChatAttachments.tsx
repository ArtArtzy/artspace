"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { faArrowUpRightFromSquare, faLocationDot, faMicrophone, faPlay, faVideo } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getChatMapUrl, getChatYouTubeId, writerChatMapStyles, type WriterChatExtraMedia, type WriterChatLocation, type WriterChatMapStyle, type WriterChatMessage, type WriterChatYouTube } from "@/data/writer-chat";
import WriterChatVoiceEditor from "./WriterChatVoiceEditor";
import styles from "./WriterChatAttachments.module.css";

const field = "ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const control = "ds-button-secondary min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const errorClass = "text-ds-body-sm text-[var(--arn-status-danger)]";
export const writerChatAttachmentLabels = { photo: "รูปภาพ", sticker: "สติ๊กเกอร์", location: "ตำแหน่ง", voice: "ข้อความเสียง", youtube: "วิดีโอ YouTube" };

function MapArtwork({ style, miniature = false }: { style: WriterChatMapStyle; miniature?: boolean }) {
  return <span aria-hidden="true" className={`${styles.map} ${styles[style]} ${miniature ? styles.mini : ""} rounded-ds-md`}>
    <span className={styles.pin}><FontAwesomeIcon icon={faLocationDot} /></span>
  </span>;
}

function LocationCard({ media, text, interactive }: { media: WriterChatLocation; text: string; interactive: boolean }) {
  const href = interactive ? getChatMapUrl(media.mapUrl) : undefined;
  return (
    <div className="grid w-64 max-w-full min-w-0 gap-ds-1 p-ds-1">
      <MapArtwork style={media.style} />
      <span className="break-words text-ds-body font-medium">{media.name.trim() || "ตำแหน่ง"}</span>
      {text.trim() && <span className="whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{text}</span>}
      {href && <a className={`${control} justify-self-start`} href={href} target="_blank" rel="noopener noreferrer">เปิด Google Maps <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" /></a>}
    </div>
  );
}

function YouTubeCard({ media, text, interactive }: { media: WriterChatYouTube; text: string; interactive: boolean }) {
  const [playing, setPlaying] = useState(false);
  const videoId = getChatYouTubeId(media.url);
  const title = text.trim() || "วิดีโอ YouTube";
  if (!videoId) return <span className="text-ds-body-sm text-arn-muted">ยังไม่มีลิงก์ YouTube</span>;
  return (
    <div className="grid w-72 max-w-full min-w-0 gap-ds-1 p-ds-1">
      <span className="flex min-w-0 items-center gap-ds-2 break-words text-ds-body font-medium">
        <FontAwesomeIcon icon={faVideo} aria-hidden="true" className="shrink-0 text-arn-accent-soft" /><span className="min-w-0">{title}</span>
      </span>
      {interactive && (
        <>
          {playing ? (
            <iframe title={title} className="aspect-video min-h-[200px] w-full rounded-ds-md bg-arn-canvas" src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          ) : (
            <button type="button" className={`${control} justify-self-start`} onClick={() => setPlaying(true)}><FontAwesomeIcon icon={faPlay} aria-hidden="true" />เล่นวิดีโอ</button>
          )}
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-ds-2 justify-self-start rounded-ds-sm px-ds-2 text-ds-body-sm text-arn-accent-soft hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-arn-accent">เปิดใน YouTube <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" /></a>
        </>
      )}
    </div>
  );
}

export function WriterChatAttachment({ message, interactive = false }: { message: WriterChatMessage; interactive?: boolean }) {
  const media = message.media;
  if (!media) return null;
  if (media.kind === "location") return <LocationCard media={media} text={message.text} interactive={interactive} />;
  if (media.kind === "youtube") return <YouTubeCard media={media} text={message.text} interactive={interactive} />;
  if (media.kind === "voice") return (
    <div className="grid w-64 max-w-full min-w-0 gap-ds-1 p-ds-1">
      <span className="flex items-center gap-ds-2 text-ds-body"><FontAwesomeIcon icon={faMicrophone} aria-hidden="true" className="text-arn-accent-soft" />ข้อความเสียง</span>
      {interactive && media.src && <audio controls preload="metadata" src={media.src} aria-label="ฟังข้อความเสียง" className="block w-full min-w-0" />}
    </div>
  );
  if (!media.image) return <span className="block px-ds-2 text-ds-body-sm text-arn-muted">ยังไม่ได้เลือก{writerChatAttachmentLabels[media.kind]}</span>;
  return <Image {...media.image} alt={message.text.trim() || writerChatAttachmentLabels[media.kind]} unoptimized className={`block h-auto max-w-full ${media.kind === "sticker" ? "w-24" : "w-56 rounded-ds-md sm:w-72"}`} />;
}

export function WriterChatExtraFields({ media, text, onMediaChange, onTextChange, onBusyChange }: {
  media: WriterChatExtraMedia;
  text: string;
  onMediaChange: (media: WriterChatExtraMedia) => void;
  onTextChange: (text: string) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const id = useId();
  if (media.kind === "voice") return <WriterChatVoiceEditor id={`${id}-audio`} src={media.src} onChange={(src) => onMediaChange({ ...media, src })} onBusyChange={onBusyChange} />;
  if (media.kind === "youtube") {
    const invalid = Boolean(media.url.trim() && !getChatYouTubeId(media.url));
    return (
      <>
        <label htmlFor={`${id}-youtube`} className="text-ds-body-sm">ลิงก์วิดีโอ YouTube</label>
        <input id={`${id}-youtube`} type="text" inputMode="url" maxLength={2048} className={field} value={media.url} onChange={(event) => onMediaChange({ ...media, url: event.target.value })} placeholder="https://youtu.be/…" aria-invalid={invalid} aria-describedby={invalid ? `${id}-youtube-error` : undefined} />
        {invalid && <p id={`${id}-youtube-error`} className={errorClass}>กรุณาใช้ลิงก์วิดีโอจาก YouTube</p>}
        <label htmlFor={`${id}-caption`} className="text-ds-body-sm">ชื่อวิดีโอ (ไม่บังคับ)</label>
        <input id={`${id}-caption`} maxLength={100} className={field} value={text} onChange={(event) => onTextChange(event.target.value)} />
      </>
    );
  }

  const invalid = Boolean(media.mapUrl.trim() && !getChatMapUrl(media.mapUrl));
  return (
    <>
      <LocationCard media={media} text="" interactive={false} />
      <div className="grid grid-cols-2 gap-ds-2 sm:grid-cols-4" role="group" aria-label="รูปแบบแผนที่">
        {(Object.keys(writerChatMapStyles) as WriterChatMapStyle[]).map((style) => (
          <button key={style} type="button" aria-pressed={style === media.style} onClick={() => onMediaChange({ ...media, style })} className={`grid min-h-11 min-w-0 gap-ds-1 rounded-ds-md border p-ds-1 text-center text-ds-meta focus-visible:outline focus-visible:outline-2 focus-visible:outline-arn-accent ${style === media.style ? "border-arn-accent text-arn-accent-soft" : "border-arn-border text-arn-muted hover:border-arn-border-strong"}`}>
            <MapArtwork style={style} miniature /><span>{writerChatMapStyles[style]}</span>
          </button>
        ))}
      </div>
      <label htmlFor={`${id}-place`} className="text-ds-body-sm">ชื่อสถานที่</label>
      <input id={`${id}-place`} className={field} maxLength={100} value={media.name} onChange={(event) => onMediaChange({ ...media, name: event.target.value })} />
      <label htmlFor={`${id}-description`} className="text-ds-body-sm">รายละเอียดสถานที่ (ไม่บังคับ)</label>
      <input id={`${id}-description`} className={field} maxLength={300} value={text} onChange={(event) => onTextChange(event.target.value)} />
      <label htmlFor={`${id}-map`} className="text-ds-body-sm">ลิงก์ Google Maps (ไม่บังคับ)</label>
      <input id={`${id}-map`} type="text" inputMode="url" maxLength={2048} className={field} value={media.mapUrl} onChange={(event) => onMediaChange({ ...media, mapUrl: event.target.value })} aria-invalid={invalid} aria-describedby={invalid ? `${id}-map-error` : undefined} />
      {invalid && <p id={`${id}-map-error`} className={errorClass}>กรุณาใช้ลิงก์แชร์จาก Google Maps</p>}
    </>
  );
}

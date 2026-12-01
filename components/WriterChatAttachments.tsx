"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { faArrowUpRightFromSquare, faMicrophone, faPlay, faVideo } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getChatYouTubeId, getWriterChatSticker, writerChatLocationStyles, type WriterChatExtraMedia, type WriterChatLocation, type WriterChatLocationStyle, type WriterChatMessage, type WriterChatYouTube } from "@/data/writer-chat";
import WriterChatVoiceEditor from "./WriterChatVoiceEditor";
import styles from "./WriterChatAttachments.module.css";

const field = "ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const errorClass = "text-ds-body-sm text-[var(--arn-status-danger)]";
export const writerChatAttachmentLabels = { photo: "รูปภาพ", sticker: "สติ๊กเกอร์", location: "ตำแหน่ง", voice: "ข้อความเสียง", youtube: "วิดีโอ YouTube" };

function LocationArtwork({ style, thumbnail = false }: { style: WriterChatLocationStyle; thumbnail?: boolean }) {
  return (
    <span className={`relative block w-full overflow-hidden bg-arn-soft ${thumbnail ? "aspect-[2/1] rounded-ds-sm" : "aspect-video"}`} aria-hidden="true">
      <Image src={`/images/writer-chat/locations/map-${style}.webp`} alt="" fill sizes={thumbnail ? "152px" : "288px"} className="object-cover" />
      {!thumbnail && <span className={styles.locationPin} data-location-style={style} />}
    </span>
  );
}

function LocationCard({ media, text }: { media: WriterChatLocation; text: string }) {
  return (
    <span className={`${styles.location} grid w-72 min-w-0 max-w-full overflow-hidden rounded-ds-xl border text-left`}>
      <LocationArtwork style={media.style} />
      <span className="grid min-w-0 gap-ds-1 p-ds-3">
        <span className="text-ds-caption text-arn-muted">สถานที่ในเรื่อง</span>
        <span className="break-words text-ds-body font-semibold text-arn-text">{media.name.trim() || "ชื่อสถานที่"}</span>
        {text.trim() && <span className="whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{text}</span>}
      </span>
    </span>
  );
}

function YouTubeCard({ media, text, interactive }: { media: WriterChatYouTube; text: string; interactive: boolean }) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const videoId = getChatYouTubeId(media.url);
  const caption = text.trim();
  const title = caption || "วิดีโอ YouTube";

  useEffect(() => {
    if (playing) player.current?.focus({ preventScroll: true });
  }, [playing]);

  if (!videoId) return <span className="text-ds-body-sm text-arn-muted">ยังไม่มีลิงก์ YouTube</span>;
  const poster = (
    <span className="relative grid justify-items-center gap-ds-2">
      <span className={styles.videoDisc} aria-hidden="true"><FontAwesomeIcon icon={faPlay} className="size-4" /></span>
      {interactive && <span className="text-ds-meta font-medium">เล่นวิดีโอ</span>}
    </span>
  );
  return (
    <span className={`${styles.videoCard} grid w-72 min-w-0 max-w-full overflow-hidden rounded-ds-xl border text-left`}>
      {interactive ? playing ? (
        <iframe ref={player} title={title} className="block aspect-video min-h-[200px] w-full bg-arn-canvas" src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" aria-label={caption ? `เล่นวิดีโอ ${caption}` : "เล่นวิดีโอ"} className={`${styles.videoPoster} ds-focus focus-visible:outline-offset-[-3px]`} onClick={() => setPlaying(true)}>
          {poster}
        </button>
      ) : (
        <span className={styles.videoPoster} aria-hidden="true">{poster}</span>
      )}
      <span className="grid min-w-0 gap-ds-1 p-ds-2 sm:px-ds-3">
        {caption && <span className="flex items-center gap-ds-1 text-ds-caption text-arn-muted"><FontAwesomeIcon icon={faVideo} aria-hidden="true" className="size-3" /> YouTube</span>}
        <span className="break-words text-ds-body font-semibold text-arn-text">{title}</span>
        {interactive && (
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className={`${styles.videoLink} ds-focus inline-flex min-h-11 items-center gap-ds-2 justify-self-start rounded-full px-ds-3 text-ds-meta text-arn-text hover:underline`}>
            เปิดใน YouTube <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" className="size-3" />
          </a>
        )}
      </span>
    </span>
  );
}

export function WriterChatAttachment({ message, interactive = false }: { message: WriterChatMessage; interactive?: boolean }) {
  const media = message.media;
  if (!media) return null;
  if (media.kind === "location") return <LocationCard media={media} text={message.text} />;
  if (media.kind === "youtube") return <YouTubeCard media={media} text={message.text} interactive={interactive} />;
  if (media.kind === "voice") return (
    <div className="grid w-64 max-w-full min-w-0 gap-ds-1 p-ds-1">
      <span className="flex items-center gap-ds-2 text-ds-body"><FontAwesomeIcon icon={faMicrophone} aria-hidden="true" className="text-arn-accent-soft" />ข้อความเสียง</span>
      {interactive && media.src && <audio controls preload="metadata" src={media.src} aria-label="ฟังข้อความเสียง" className="block w-full min-w-0" />}
    </div>
  );
  if (!media.image) return <span className="block px-ds-2 text-ds-body-sm text-arn-muted">ยังไม่ได้เลือก{writerChatAttachmentLabels[media.kind]}</span>;
  const description = message.text.trim();
  if (media.kind === "sticker") {
    const sticker = getWriterChatSticker(media.image.src);
    return <Image {...media.image} alt={sticker ? `สติ๊กเกอร์${sticker.collectionLabel} ${sticker.label}` : description || writerChatAttachmentLabels.sticker} unoptimized className="block h-auto w-24 max-w-full" />;
  }
  return (
    <span data-chat-photo className="grid w-56 min-w-0 max-w-full gap-ds-1 sm:w-72">
      <Image {...media.image} alt={description || writerChatAttachmentLabels.photo} unoptimized className="block h-auto w-full rounded-ds-md" />
      {description && <span aria-hidden="true" className="whitespace-pre-wrap break-words px-ds-2 py-ds-1 text-ds-body-sm">{description}</span>}
    </span>
  );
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

  return (
    <>
      <label htmlFor={`${id}-place`} className="text-ds-body-sm">ชื่อสถานที่</label>
      <input id={`${id}-place`} className={field} maxLength={100} placeholder="เช่น ร้านชาริมคลอง" value={media.name} onChange={(event) => onMediaChange({ ...media, name: event.target.value })} />
      <label htmlFor={`${id}-description`} className="text-ds-body-sm">รายละเอียดสถานที่ (ไม่บังคับ)</label>
      <textarea id={`${id}-description`} rows={2} className={`resize-y ${field}`} maxLength={300} value={text} onChange={(event) => onTextChange(event.target.value)} />
      <div className="mt-ds-2 grid min-w-0 grid-cols-1 gap-ds-3 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid min-w-0 grid-cols-1 content-start gap-ds-2">
          <p id={`${id}-location-style`} className="text-ds-body-sm">บรรยากาศของการ์ด</p>
          <div className="grid grid-cols-2 gap-ds-2 sm:grid-cols-4" role="group" aria-labelledby={`${id}-location-style`}>
            {(Object.keys(writerChatLocationStyles) as WriterChatLocationStyle[]).map((style) => (
              <button key={style} type="button" aria-pressed={style === media.style} onClick={() => onMediaChange({ ...media, style })}
                className="ds-focus grid min-w-0 gap-ds-1 rounded-ds-md border border-arn-border bg-arn-soft p-ds-1 text-ds-meta text-arn-muted transition-colors hover:border-arn-border-strong aria-pressed:border-arn-accent aria-pressed:bg-arn-raised aria-pressed:text-arn-accent-soft">
                <LocationArtwork style={style} thumbnail />
                <span className="min-w-0 break-words px-ds-1">{writerChatLocationStyles[style]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 content-start gap-ds-2">
          <p className="text-ds-body-sm text-arn-muted">ตัวอย่างในแชต</p>
          <LocationCard media={media} text={text} />
        </div>
      </div>
    </>
  );
}

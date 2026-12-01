"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { faFeatherPointed, faMicrophone, faPaperPlane, faRotate } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { WriterProseBlock } from "@/data/writer-prose";
import { RichTextContent } from "./RichTextEditor";
import styles from "./StoryProseBlocks.module.css";

function StoryImage({ image }: { image: NonNullable<Extract<WriterProseBlock, { kind: "photo" }>["image"]> }) {
  return <Image src={image.src} alt={image.alt || ""} width={image.width} height={image.height} sizes="(min-width: 768px) 640px, 94vw"
    unoptimized={image.src.startsWith("data:")} className="block h-auto w-full object-cover" />;
}

function Postcard({ block }: { block: Extract<WriterProseBlock, { kind: "postcard" }> }) {
  const [flipped, setFlipped] = useState(false);
  const descriptionId = useId();
  return (
    <div>
      <button type="button" className={`ds-focus ${styles.postcard}`} aria-pressed={flipped} aria-describedby={flipped ? descriptionId : undefined}
        aria-label={`พลิกโปสการ์ด ${block.title}`} onClick={() => setFlipped(!flipped)}>
        <span className={styles.postcardStack} data-flipped={flipped}>
          <span className={styles.postcardFront} aria-hidden={flipped}>
            {block.image && <StoryImage image={block.image} />}
            <span className={styles.cardCaption}><strong>{block.title}</strong><span><FontAwesomeIcon icon={faRotate} aria-hidden="true" /> พลิกอ่าน</span></span>
          </span>
          <span className={styles.postcardBack} aria-hidden={!flipped}>
            <span className={styles.postcardHeading} aria-hidden="true">ไปรษณียบัตร</span>
            <span className={styles.postcardInterior}>
              <span className={styles.paperMessage}>{block.message}</span>
              <span className={styles.postcardAddress} aria-hidden="true">
                <span className={styles.postage}>
                  <span className={styles.stamp}><FontAwesomeIcon icon={faPaperPlane} /></span>
                  <span className={styles.postmark} />
                </span>
                <span className={styles.addressLines}>
                  <span>ผู้รับ</span>
                  <span /><span /><span />
                </span>
              </span>
            </span>
            <span className={styles.flipHint}><FontAwesomeIcon icon={faRotate} aria-hidden="true" /> พลิกกลับ</span>
          </span>
        </span>
      </button>
      <span id={descriptionId} className="sr-only" aria-live="polite">{flipped ? block.message : ""}</span>
    </div>
  );
}

function Letter({ block }: { block: Extract<WriterProseBlock, { kind: "letter" }> }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section className={styles.envelope} data-open={open}>
      <button type="button" className={`ds-focus ${styles.envelopeButton}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        <span className={styles.envelopeFlap} aria-hidden="true" />
        <span className={styles.envelopeSeal} aria-hidden="true"><FontAwesomeIcon icon={faFeatherPointed} /></span>
        <span className={styles.envelopeCaption}>
          <strong>{block.title}</strong>
          <span>{open ? "พับจดหมายกลับ" : "เปิดซองจดหมาย"}</span>
        </span>
      </button>
      <div id={id} className={styles.letterPaper} hidden={!open}><p className={styles.paperMessage}>{block.message}</p></div>
    </section>
  );
}

function Recorder({ block }: { block: Extract<WriterProseBlock, { kind: "audio" }> }) {
  const [playing, setPlaying] = useState(false);
  return (
    <section className={styles.recorder} aria-label={block.title} data-playing={playing}>
      <div className={styles.recorderHeader}>
        <span aria-hidden="true" className={styles.cassette}><span /><span /></span>
        <p className="flex min-w-0 items-center gap-ds-2 break-words font-semibold">
          <FontAwesomeIcon icon={faMicrophone} aria-hidden="true" /> {block.title}
        </p>
      </div>
      <audio controls preload="metadata" src={block.src} aria-label={`ฟังเสียง ${block.title}`}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onWaiting={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      {block.transcript && <details><summary className="ds-focus cursor-pointer text-ds-body-sm">อ่านข้อความถอดเสียง</summary><p className="mt-ds-2 whitespace-pre-wrap">{block.transcript}</p></details>}
    </section>
  );
}

export default function StoryProseBlocks({ blocks }: { blocks: readonly WriterProseBlock[] }) {
  return <div className={styles.story}>
    {blocks.map((block) => {
      switch (block.kind) {
        case "text": return <RichTextContent key={block.id} value={block.document} prose />;
        case "postcard": return <Postcard key={block.id} block={block} />;
        case "letter": return <Letter key={block.id} block={block} />;
        case "audio": return <Recorder key={block.id} block={block} />;
        case "photo": return block.image && <figure key={block.id} className={styles.photo}>
          <StoryImage image={block.image} />
          {block.title && <figcaption>{block.title}</figcaption>}
        </figure>;
      }
    })}
  </div>;
}

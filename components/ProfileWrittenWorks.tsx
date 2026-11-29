"use client";

import { useState } from "react";
import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import BookCard from "@/components/BookCard";
import { findDraftWriter, type WriterIdentity } from "@/data/reader-profile";
import type { WriterDraft } from "@/data/writer-drafts";
import { formatCount } from "@/data/writer-insights";
import { getWriterProjectMetrics, type WriterPreviewProject } from "@/data/writer-projects";

export default function ProfileWrittenWorks({ writers, drafts, projects, publicPreview = false }: { writers: WriterIdentity[]; drafts: WriterDraft[]; projects: WriterPreviewProject[]; publicPreview?: boolean }) {
  const [selectedPen, setSelectedPen] = useState("");

  const works = [
    ...(publicPreview ? [] : drafts).map((draft) => {
      const writer = findDraftWriter(draft, writers);
      const author = writer?.name ?? (typeof draft.penName === "string" ? draft.penName.trim() : "");
      return {
        id: `local:${draft.id}`,
        pen: writer?.id ?? (author ? `legacy:${author}` : ""),
        mode: draft.mode,
        book: {
          title: draft.title,
          image: draft.cover || "/images/writer-studio-new-story.webp",
          status: "ongoing" as const,
          author,
          format: draft.format,
          category: draft.category,
          episodes: "0",
          views: "0",
          likes: "0",
        },
      };
    }),
    ...projects.filter(project => !publicPreview || project.published > 0).map(({ id, penNameId, penName, title, cover, status, chapters, published, tags, category, mode }) => {
      const writer = findDraftWriter({ penNameId, penName }, writers);
      const { views, likes } = getWriterProjectMetrics({ id, status });
      return {
        id,
        pen: writer?.id ?? "",
        mode: mode ?? (tags[0] === "แฟนฟิค" ? "fanfic" as const : "novel" as const),
        book: {
          title,
          image: cover,
          status: status === "finished" && (!publicPreview || published >= chapters) ? "completed" as const : "ongoing" as const,
          author: writer?.name ?? penName ?? "",
          category: category ?? tags[1] ?? "",
          episodes: String(publicPreview ? published : chapters),
          views: views === undefined ? undefined : formatCount(views),
          likes: likes === undefined ? undefined : formatCount(likes),
        },
      };
    }),
  ];
  const pens = new Map(writers.map(({ id, name }) => [id, name]));
  for (const { pen, book: { author } } of works) {
    if (pen && author && !pens.has(pen)) pens.set(pen, author);
  }
  const activePen = pens.has(selectedPen) ? selectedPen : "";
  const visibleWorks = activePen ? works.filter(({ pen }) => pen === activePen) : works;

  return (
    <section aria-labelledby="profile-works-title" className="ds-card space-y-ds-3 p-ds-4">
      <div className="flex flex-wrap items-center justify-between gap-ds-3">
        <h2 className="flex items-center gap-ds-2 text-ds-h3" id="profile-works-title">
          <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faBookOpen} />
          {publicPreview ? "เรื่องที่เขียน" : "เรื่องที่ฉันเขียน"}
        </h2>
        <label className="w-full min-w-0 text-ds-body-sm text-arn-muted sm:w-48">
          <span className="sr-only">กรองตามนามปากกา</span>
          <select className="ds-input min-h-11 w-full truncate px-ds-3 text-arn-text" onChange={(event) => setSelectedPen(event.target.value)} value={activePen}>
            <option value="">ทุกนามปากกา</option>
            {[...pens].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      {visibleWorks.length ? (
        <ul className="grid grid-cols-2 gap-ds-3 md:grid-cols-4">
          {visibleWorks.map(({ id, mode, book }) => (
            <li className="min-w-0" key={id}>
              <BookCard
                book={{ ...book, author: book.author || "ไม่ระบุนามปากกา" }}
                coverSizes="(min-width: 1400px) 200px, (min-width: 1280px) 15vw, (min-width: 768px) 24vw, 48vw"
                displayTitle={book.title}
                mode={mode}
              />
            </li>
          ))}
        </ul>
      ) : <p className="rounded-ds-md border border-arn-border p-ds-4 text-ds-body-sm text-arn-muted" role="status">ยังไม่มีเรื่องที่ใช้นามปากกานี้</p>}
    </section>
  );
}

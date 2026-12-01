"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { faBookmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { BookCompletedBadge } from "@/components/BookCardInfo";
import BookshelfToggleButton from "@/components/BookshelfToggleButton";
import StoryMetadata from "@/components/StoryMetadata";
import useChapterPublicationClock from "@/components/useChapterPublicationClock";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity } from "@/data/reader-profile";
import { countPublishedChapters } from "@/data/writer-chapter-publications";
import { readManagedWriterStory, subscribeWriterDrafts, type WriterDraft } from "@/data/writer-drafts";
import type { CatalogResult, SearchState } from "./catalog";

const modeColor = { novel: "text-section-novel", fanfic: "text-section-fanfic", cartoon: "text-section-cartoon" };

export default function SearchResultCard({ result, view }: { result: CatalogResult; view: SearchState["view"] }) {
  const { book, href, mode, modeLabel } = result;
  const projectId = book.projectId;
  const [snapshot, setSnapshot] = useState<{ story: WriterDraft; author?: string }>();
  const studio = snapshot?.story.id === projectId ? snapshot : undefined;
  const now = useChapterPublicationClock(studio?.story.chapterPublications, Boolean(projectId));

  useEffect(() => {
    if (!projectId) return;
    const id = projectId;
    function sync() {
      try {
        const story = readManagedWriterStory(id);
        setSnapshot(story ? { story, author: findDraftWriter(story, getWriterIdentities())?.name ?? story.penName } : undefined);
      } catch { setSnapshot(undefined); }
    }
    sync();
    const unsubscribeDrafts = subscribeWriterDrafts(sync);
    const unsubscribeWriters = subscribePostingIdentity(sync);
    return () => { unsubscribeDrafts(); unsubscribeWriters(); };
  }, [projectId]);

  const title = studio?.story.title ?? result.title;
  const category = studio?.story.category ?? book.category;
  const synopsis = studio?.story.description ?? result.synopsis;
  const tags = studio ? [...new Set([category, ...studio.story.secondaryCategories, ...studio.story.tags].filter(Boolean))] : result.tags;
  const image = studio?.story.cover || book.image;
  const episodes = studio ? String(countPublishedChapters(Number(book.episodes), studio.story.chapterPublications, now)) : book.episodes;
  const grid = view === "grid";

  return (
    <article className="ds-card relative min-w-0 transition-colors hover:border-arn-border-strong">
      <Link
        aria-label={`เปิดเรื่อง ${title}`}
        className={`ds-focus grid h-full gap-ds-3 rounded-ds-lg p-ds-3 ${grid ? "content-start" : "grid-cols-[76px_minmax(0,1fr)] sm:grid-cols-[106px_minmax(0,1fr)] sm:gap-ds-4 sm:p-ds-4"}`}
        href={href}
      >
        <div className="relative aspect-[2/3] self-start overflow-hidden rounded-ds-md bg-arn-raised">
          <Image alt="" className="object-cover" fill sizes={grid ? "(min-width: 1280px) 220px, (min-width: 768px) 28vw, 45vw" : "(min-width: 640px) 106px, 76px"} src={image} unoptimized={image.startsWith("data:")} />
          <BookCompletedBadge book={book} position="left-ds-2 top-ds-2" />
        </div>
        <div className="min-w-0">
          <p className={`line-clamp-1 text-ds-meta text-arn-muted ${grid ? "" : "pr-11"}`}>
            <span className={modeColor[mode]}>{modeLabel}</span> · {category}
            {book.format === "chat" && " · แชท"}
          </p>
          <h3 className={`mt-ds-1 line-clamp-2 break-words text-ds-body font-semibold text-arn-text ${grid ? "" : "pr-11"}`}>{title}</h3>
          <p className="mt-ds-1 truncate text-ds-body-sm text-arn-muted">{studio?.author || book.author}</p>
          {!grid && <p className="mt-ds-2 line-clamp-2 text-ds-body-sm leading-relaxed text-arn-muted">{synopsis}</p>}
          <StoryMetadata episodes={episodes} views={book.views} likes={book.likes} />
          {!grid && (
            <ul aria-label="แท็ก" className="mt-ds-2 flex flex-wrap gap-ds-1">
              {tags.slice(0, 3).map((tag) => <li className="ds-chip max-w-full break-words px-ds-2 py-ds-1 text-ds-meta" key={tag}>#{tag}</li>)}
            </ul>
          )}
        </div>
      </Link>
      <BookshelfToggleButton
        className="ds-button-secondary absolute right-ds-3 top-ds-3 z-40 !h-11 !w-11 !rounded-ds-md"
        icon={<FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faBookmark} />}
        iconOnly
        mode={mode}
        title={book.title}
      />
    </article>
  );
}

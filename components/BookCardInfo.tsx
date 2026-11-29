import type { ComponentProps } from "react";
import type { ReadModeId } from "@/components/ReadSubMenu";
import StoryMetadata from "@/components/StoryMetadata";
import BookTitleIcons from "@/components/BookTitleIcons";
import type { CategoryBook } from "@/data/categoryBooks";
import { resolveStoryStatus } from "@/data/storyStatus";

type BookCardInfoProps = {
  title: string;
  author?: string;
  mode?: ReadModeId;
  format?: CategoryBook["format"];
  stats?: ComponentProps<typeof StoryMetadata>;
  compact?: boolean;
};

export default function BookCardInfo({ title, author, mode, format, stats, compact = false }: BookCardInfoProps) {
  return (
    <div data-book-info className={compact ? "min-w-0" : "mt-ds-2 min-w-0"}>
      <h3 data-book-title className={`line-clamp-2 break-words text-ds-body font-medium text-white ${compact ? "" : "min-h-[3.2em]"}`} title={format === "chat" ? `${title} · แบบแชท` : title}>
        <BookTitleIcons mode={mode} format={format} />
        {title}
      </h3>
      {author && <p data-book-author className="truncate text-ds-body text-arn-muted" title={author}>{author}</p>}
      {stats && <StoryMetadata episodes={stats.episodes} views={stats.views} likes={stats.likes} />}
    </div>
  );
}

export function BookCompletedBadge({ book, position = "right-ds-2 top-ds-2" }: {
  book: Pick<CategoryBook, "title" | "episodes" | "status">;
  position?: string;
}) {
  if (resolveStoryStatus(book) !== "completed") return null;
  return <span className={`absolute z-30 rounded-ds-sm bg-arn-accent px-ds-2 py-ds-1 text-ds-meta font-medium text-arn-accent-ink ${position}`}>จบ</span>;
}

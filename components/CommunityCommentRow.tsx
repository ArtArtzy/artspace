import Image from "next/image";
import type { ReactNode } from "react";
import CommunitySpoilerText from "@/components/CommunitySpoilerText";
import ContentReportButton from "@/components/ContentReportButton";
import DiscussionProfileAvatar from "@/components/DiscussionProfileAvatar";

type Comment = { id: string; author: string; avatar?: string; body: string; image?: string };

export function CommunityCommentList({ children, parentAuthor, depth = 0 }: { children: ReactNode; parentAuthor?: string; depth?: number }) {
  return (
    <ul
      aria-label={parentAuthor ? `คำตอบถึง ${parentAuthor}` : undefined}
      className={depth === 0 ? "mt-ds-3 divide-y divide-arn-border"
        : depth === 1 ? "ms-ds-3 mt-ds-2 border-l border-arn-border ps-ds-3 sm:ms-ds-6"
        : depth === 2 ? "mt-ds-2 border-l border-arn-border ps-ds-2"
        : "mt-ds-2"}
    >
      {children}
    </ul>
  );
}

export default function CommunityCommentRow({ comment, contextId, metadata, title, actions, reply, preview, localAuthor }: {
  comment: Comment;
  contextId: string;
  metadata?: ReactNode;
  title?: ReactNode;
  actions: ReactNode;
  reply: ReactNode;
  preview?: boolean;
  localAuthor?: boolean;
}) {
  return (
    <article className="flex min-w-0 gap-ds-3">
      <DiscussionProfileAvatar author={comment.author} avatar={comment.avatar} localAuthor={localAuthor} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-ds-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-ds-2 gap-y-ds-1">
            <p className="min-w-0 break-words text-ds-body-sm font-medium text-arn-text">{comment.author}</p>
            {metadata}
          </div>
          <ContentReportButton compact target={{ kind: "comment", id: comment.id, context: `ความคิดเห็นของ ${comment.author}`, contextId }} />
        </div>
        {title}
        {comment.body && (
          <p className={`mt-ds-1 whitespace-pre-wrap break-words text-ds-body text-arn-muted ${preview ? "line-clamp-3" : ""}`}>
            <CommunitySpoilerText text={comment.body} />
          </p>
        )}
        {comment.image && (
          <div className="relative mt-ds-3 aspect-video w-full max-w-sm overflow-hidden rounded-ds-md border border-arn-border bg-arn-surface-soft">
            <Image alt="รูปภาพแนบในความคิดเห็น" className="object-contain" fill sizes="(min-width: 640px) 384px, 85vw" src={comment.image} unoptimized />
          </div>
        )}
        <div className="mt-ds-2">{actions}</div>
        {reply}
      </div>
    </article>
  );
}

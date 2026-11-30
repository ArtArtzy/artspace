"use client";

import CommunityCommentRow, { CommunityCommentList } from "@/components/CommunityCommentRow";
import CommunityHeartButton from "@/components/CommunityHeartButton";
import CommunityReplyForm from "@/components/CommunityReplyForm";
import { readCommunityImage } from "@/data/communityAttachments";
import { saveLocalCommunityReply, useLocalCommunityReplies } from "@/data/localCommunityReplies";

type Comment = { id: string; author: string; avatar?: string; body: string; image?: string; likes?: number; localAuthor?: boolean };
type SeedComment = Comment & { reply?: Comment };
type CommentGroups = Map<string | null, Comment[]>;

function ReplyForm({ slug, comment }: { slug: string; comment?: Comment }) {
  return (
    <CommunityReplyForm postSlug={slug} comment={comment} onSave={async ({ body, image, identity }) => {
      saveLocalCommunityReply(slug, {
        parentId: comment?.id ?? null,
        author: identity.name,
        avatar: identity.avatar,
        body,
        image: image ? await readCommunityImage(image) : undefined,
      });
    }} />
  );
}

function CommentList({ slug, comments, parent, depth = 0 }: { slug: string; comments: CommentGroups; parent?: Comment; depth?: number }) {
  const entries = comments.get(parent?.id ?? null) ?? [];
  if (!entries.length) return null;

  return (
    <CommunityCommentList parentAuthor={parent?.author} depth={depth}>
      {entries.map((comment) => (
        <li className="scroll-mt-24 py-ds-3" id={`community-${comment.id}`} key={comment.id}>
          <CommunityCommentRow
            comment={comment}
            contextId={slug}
            localAuthor={comment.localAuthor}
            actions={<CommunityHeartButton slug={slug} commentId={comment.id} count={comment.likes} />}
            reply={<ReplyForm slug={slug} comment={comment} />}
          />
          <CommentList slug={slug} comments={comments} parent={comment} depth={depth + 1} />
        </li>
      ))}
    </CommunityCommentList>
  );
}

export function CommunityThreadReplyCount({ slug, initialCount }: { slug: string; initialCount: number }) {
  const count = initialCount + useLocalCommunityReplies(slug).length;

  return (
    <span aria-label={`ความคิดเห็น ${count}`} className="inline-flex items-center gap-1">
      <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5.5h16v11H9l-5 3v-14Z" /></svg>
      {count}
    </span>
  );
}

export default function CommunityPostInteractions({ slug, likes, views, seedComments }: { slug: string; likes: number; views: string; seedComments: SeedComment[] }) {
  const localReplies = useLocalCommunityReplies(slug);
  const comments: CommentGroups = new Map();
  function addComment(parentId: string | null, comment: Comment) {
    const siblings = comments.get(parentId);
    if (siblings) siblings.push(comment);
    else comments.set(parentId, [comment]);
  }
  for (const { reply, ...comment } of seedComments) {
    addComment(null, comment);
    if (reply) addComment(comment.id, reply);
  }
  for (const reply of localReplies) addComment(reply.parentId, { ...reply, localAuthor: true });
  const replyCount = Array.from(comments.values()).reduce((total, entries) => total + entries.length, 0);

  return (
    <>
      <div className="mt-ds-6 flex flex-wrap items-center gap-ds-4 border-t border-arn-border pt-ds-4 text-ds-meta text-arn-muted">
        <CommunityHeartButton slug={slug} count={likes} />
        <a className="hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent" href="#community-replies">
          {replyCount} ความคิดเห็น
        </a>
        <span>เข้าชม {views} ครั้ง</span>
      </div>
      <section className="mt-ds-6 scroll-mt-24" id="community-replies" aria-labelledby="community-replies-title">
        <h2 className="text-ds-h3" id="community-replies-title">ความคิดเห็น ({replyCount})</h2>
        {comments.has(null)
          ? <CommentList slug={slug} comments={comments} />
          : <p className="mt-ds-3 text-ds-body-sm text-arn-muted">ยังไม่มีความคิดเห็น</p>}
      </section>
      <div className="mt-ds-4"><ReplyForm slug={slug} /></div>
    </>
  );
}

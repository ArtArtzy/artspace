"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { faCommentDots, faEye } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CompactPageHeader from "@/components/CompactPageHeader";
import { HeartButton } from "@/components/CommunityHeartButton";
import CommunityReplyForm from "@/components/CommunityReplyForm";
import CommunityCommentRow, { CommunityCommentList } from "@/components/CommunityCommentRow";
import Footer from "@/components/Footer";
import { readCommunityImage } from "@/data/communityAttachments";
import type { NovelDetails } from "@/data/novelDetails";
import { getSampleStoryDiscussions, readStoryDiscussions, recordStoryDiscussionView, sampleStoryDiscussionReplies, saveStoryDiscussion, saveStoryDiscussionReply, storyDiscussionHeartKey, subscribeStoryDiscussions, type StoryDiscussion, type StoryDiscussionReply } from "@/data/storyDiscussions";

const pageSize = 5;
const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const dateFormat = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });
const formatCount = new Intl.NumberFormat("th-TH");
const emptyDiscussions: ReturnType<typeof readStoryDiscussions> = { posts: [], replies: [], views: new Map() };

function useLocalStoryDiscussions(novel: NovelDetails) {
  const [localDiscussions, setLocalDiscussions] = useState<typeof emptyDiscussions | null>(null);
  useEffect(() => {
    function sync() {
      try {
        setLocalDiscussions(readStoryDiscussions(novel));
      } catch {
        setLocalDiscussions(emptyDiscussions);
      }
    }
    const unsubscribe = subscribeStoryDiscussions(novel, sync);
    sync();
    return unsubscribe;
  }, [novel]);

  return localDiscussions;
}

type DiscussionProps = {
  novel: NovelDetails;
  episode?: number;
};

function storyEpisodeDiscussionHref(novel: NovelDetails, episode: number) {
  return `/read/episode?${new URLSearchParams({ title: novel.storageTitle, mode: novel.mode, episode: String(episode) })}#episode-discussions`;
}

export default function StoryDiscussions({ novel, episode }: DiscussionProps) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [page, setPage] = useState(1);
  const localDiscussions = useLocalStoryDiscussions(novel) ?? emptyDiscussions;
  const isStoryLevel = episode === undefined;
  const chapters = new Map(novel.episodes.filter(({ locked }) => !locked).map(({ number, title }) => [number, title]));

  const posts = [...localDiscussions.posts, ...getSampleStoryDiscussions(novel)]
    .filter((post) => episode === undefined
      ? post.episode === null || chapters.has(post.episode)
      : post.episode === episode)
    .sort((a, b) => b.createdAt - a.createdAt);
  const repliesByPost = new Map<string, StoryDiscussionReply[]>();
  for (const reply of [...sampleStoryDiscussionReplies, ...localDiscussions.replies]) {
    const replies = repliesByPost.get(reply.postId);
    if (replies) replies.push(reply);
    else repliesByPost.set(reply.postId, [reply]);
  }
  const totalPages = Math.max(1, Math.ceil(posts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visiblePosts = posts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function changePage(next: number) {
    setPage(next);
    heading.current?.focus();
  }

  return (
    <section id={episode === undefined ? "story-discussions" : "episode-discussions"} aria-labelledby={headingId} className="ds-card scroll-mt-28 p-ds-4 text-arn-text md:p-ds-6">
      <h2 ref={heading} id={headingId} tabIndex={-1} className="ds-focus flex scroll-mt-28 items-center gap-ds-2 text-ds-h3">
        <FontAwesomeIcon icon={faCommentDots} aria-hidden="true" className="h-4 w-4 text-arn-accent" />
        {isStoryLevel ? "ความคิดเห็นเรื่องนี้" : `ความคิดเห็นตอนที่ ${episode}`}
      </h2>
      <p className="mt-ds-1 text-ds-body-sm text-arn-muted">
        {isStoryLevel && "รวมความคิดเห็นเกี่ยวกับเรื่องนี้และจากทุกตอน · "}{formatCount.format(posts.length)} ความคิดเห็น
      </p>
      <div className="mt-ds-4">
        <CommunityReplyForm formId={isStoryLevel ? "story-comment" : "episode-comment"} compact={!isStoryLevel} storyAction="comment" onSave={async ({ body, image, identity }) => {
          saveStoryDiscussion(novel, {
            episode: episode ?? null,
            body,
            author: identity.name,
            avatar: identity.avatar,
            authorRole: identity.role,
            image: image ? await readCommunityImage(image) : undefined,
          });
          setPage(1);
        }} />
      </div>
      {visiblePosts.length ? (
        <CommunityCommentList>
          {visiblePosts.map((post) => (
            <li key={post.id} className="py-ds-3">
              <DiscussionPost post={post} replies={repliesByPost.get(post.id) ?? []} localViews={localDiscussions.views.get(post.id) ?? 0} episode={episode} novel={novel} chapterTitle={post.episode === null ? undefined : chapters.get(post.episode)} />
            </li>
          ))}
        </CommunityCommentList>
      ) : (
        <p className="mt-ds-4 rounded-ds-md border border-dashed border-arn-border-strong p-ds-4 text-ds-body text-arn-muted">
          {isStoryLevel ? "ยังไม่มีความคิดเห็นเรื่องนี้" : "ยังไม่มีความคิดเห็นในตอนนี้"}
        </p>
      )}
      {totalPages > 1 && (
        <nav aria-label="หน้ารายการความคิดเห็น" className="mt-ds-4 flex flex-wrap items-center justify-center gap-ds-2">
          <button type="button" className={`ds-button-secondary disabled:pointer-events-none disabled:opacity-40 ${button}`} disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>ก่อนหน้า</button>
          <span aria-live="polite" className="px-ds-1 text-ds-meta text-arn-muted">หน้า {currentPage} / {totalPages}</span>
          <button type="button" className={`ds-button-secondary disabled:pointer-events-none disabled:opacity-40 ${button}`} disabled={currentPage === totalPages} onClick={() => changePage(currentPage + 1)}>ถัดไป</button>
        </nav>
      )}
    </section>
  );
}

function DiscussionPost({ post, replies, localViews, episode, novel, chapterTitle }: {
  post: StoryDiscussion;
  replies: StoryDiscussionReply[];
  localViews: number;
  episode?: number;
  novel: NovelDetails;
  chapterTitle?: string;
}) {
  const origin = post.episode === null ? "ระดับเรื่อง" : `จากตอนที่ ${post.episode}`;
  const query = new URLSearchParams({ title: novel.storageTitle, mode: novel.mode, post: post.id });
  if (episode !== undefined) query.set("fromEpisode", String(episode));
  const href = `/read/discussion?${query}`;
  const contextId = storyDiscussionContext(novel);

  return (
    <>
      <CommunityCommentRow
        comment={post}
        contextId={contextId}
        localAuthor={!post.id.startsWith("sample-")}
        preview={Boolean(post.title)}
        metadata={(
          <>
            <DiscussionMetadata role={post.authorRole} createdAt={post.createdAt} />
            {post.episode !== null && episode === undefined ? (
              <Link href={storyEpisodeDiscussionHref(novel, post.episode)} aria-label={chapterTitle ? `${origin} · ${chapterTitle}` : origin} className="ds-chip min-h-11 px-ds-3 text-arn-accent-soft hover:border-arn-accent">{origin}</Link>
            ) : <span className="ds-chip px-ds-3">{origin}</span>}
          </>
        )}
        title={post.title && (
          <h3 className="break-words text-ds-body font-semibold">
            <Link href={href} className="ds-focus inline-flex min-h-11 items-center hover:text-arn-accent-soft hover:underline">{post.title}</Link>
          </h3>
        )}
        actions={(
          <div className="flex flex-wrap items-center gap-x-ds-3 gap-y-ds-1">
            <DiscussionMetrics novel={novel} post={post} replyCount={replies.length} localViews={localViews} />
            {!post.title && (
              <Link href={href} className="ds-focus inline-flex min-h-11 items-center text-ds-body-sm text-arn-accent-soft hover:underline">
                เปิดความคิดเห็น
              </Link>
            )}
          </div>
        )}
        reply={<StoryReplyForm novel={novel} postId={post.id} comment={post} />}
      />
      <StoryReplyTree novel={novel} postId={post.id} replies={replies} parentAuthor={post.author} />
    </>
  );
}

export function StoryDiscussionDetail({ novel, postId, backHref, fromEpisode }: { novel: NovelDetails; postId: string; backHref: string; fromEpisode: boolean }) {
  const localDiscussions = useLocalStoryDiscussions(novel);
  const post = (localDiscussions?.posts.find((item) => item.id === postId) ?? getSampleStoryDiscussions(novel).find((item) => item.id === postId));
  const backLabel = fromEpisode ? "กลับไปที่ความคิดเห็นของตอน" : "กลับไปรายการความคิดเห็น";
  const canReadPost = post && (post.episode === null || novel.episodes.some((item) => item.number === post.episode && !item.locked));
  const viewRecorded = useRef(false);
  useEffect(() => {
    if (!canReadPost || viewRecorded.current) return;
    viewRecorded.current = true;
    recordStoryDiscussionView(novel, postId);
  }, [canReadPost, novel, postId]);
  const replies: StoryDiscussionReply[] = [...sampleStoryDiscussionReplies, ...(localDiscussions?.replies ?? [])]
    .filter((reply) => reply.postId === postId);

  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref={backHref} backLabel={backLabel} brandHref="/" context={fromEpisode ? "ความคิดเห็นของตอน" : "ความคิดเห็นเรื่องนี้"} title={novel.title} sticky />
      <main className="mx-auto max-w-4xl px-ds-4 py-ds-8 md:px-ds-6">
        <article className="ds-card min-w-0 p-ds-4 text-arn-text md:p-ds-6">
          <Link href={backHref} className="ds-focus inline-flex min-h-11 items-center gap-ds-2 text-ds-body-sm text-arn-accent-soft hover:underline">
            <span aria-hidden="true">←</span> {backLabel}
          </Link>
          {canReadPost ? (
            <>
              <p className="my-ds-4 text-ds-meta text-arn-muted">{novel.title} · {post.episode === null ? "ระดับเรื่อง" : `จากตอนที่ ${post.episode}`}</p>
              <CommunityCommentRow
                comment={post}
                contextId={storyDiscussionContext(novel)}
                localAuthor={!post.id.startsWith("sample-")}
                metadata={<DiscussionMetadata role={post.authorRole} createdAt={post.createdAt} />}
                title={<h1 className="mt-ds-2 break-words text-ds-h2 md:text-ds-h1">{post.title || `ความคิดเห็นของ ${post.author}`}</h1>}
                actions={(
                  <div className="flex flex-wrap items-center gap-x-ds-3 gap-y-ds-1">
                    <DiscussionMetrics novel={novel} post={post} replyCount={replies.length} localViews={localDiscussions?.views.get(postId) ?? 0} />
                  </div>
                )}
                reply={<a href="#story-reply" className="ds-focus inline-flex min-h-9 items-center text-ds-body-sm font-medium text-arn-accent-soft hover:text-arn-text">ตอบกลับ</a>}
              />
              <section id="story-replies" aria-labelledby="story-replies-title" className="mt-ds-6 scroll-mt-24 border-t border-arn-border pt-ds-4">
                <h2 id="story-replies-title" className="text-ds-h3">คำตอบ ({replies.length})</h2>
                <StoryReplyTree novel={novel} postId={postId} replies={replies} />
                <div className="mt-ds-4">
                  <StoryReplyForm novel={novel} postId={postId} />
                </div>
              </section>
            </>
          ) : <p role="status" className="mt-ds-4 text-ds-body text-arn-muted">{localDiscussions ? "ไม่พบความคิดเห็นนี้" : "กำลังโหลดความคิดเห็น"}</p>}
        </article>
      </main>
      <Footer responsive />
    </div>
  );
}

function DiscussionMetrics({ novel, post, replyCount, localViews }: { novel: NovelDetails; post: StoryDiscussion; replyCount: number; localViews: number }) {
  return (
    <>
      <span className="inline-flex items-center gap-ds-1 text-ds-body-sm text-arn-muted">
        <FontAwesomeIcon icon={faEye} aria-hidden="true" className="h-4 w-4" />
        {formatCount.format((post.views ?? 0) + localViews)} วิว
      </span>
      <span className="inline-flex items-center gap-ds-1 text-ds-body-sm text-arn-muted">
        <FontAwesomeIcon icon={faCommentDots} aria-hidden="true" className="h-4 w-4" />
        {formatCount.format(replyCount)} คำตอบ
      </span>
      <HeartButton storageKey={storyDiscussionHeartKey(novel, "post", post.id)} label="ถูกใจความคิดเห็น" count={post.likes} />
    </>
  );
}

function DiscussionMetadata({ role, createdAt }: { role?: string; createdAt: number }) {
  return (
    <>
      {role && <span className="text-ds-meta text-arn-accent-soft">{role}</span>}
      <time dateTime={new Date(createdAt).toISOString()} className="text-ds-meta text-arn-muted">{dateFormat.format(createdAt)}</time>
    </>
  );
}

function storyDiscussionContext(novel: NovelDetails) {
  return JSON.stringify(["story", novel.mode, novel.authorSlug, novel.catalogTitle]);
}

function StoryReplyForm({ novel, postId, comment }: { novel: NovelDetails; postId: string; comment?: { id: string; author: string } }) {
  return (
    <CommunityReplyForm
      comment={comment}
      formId={comment ? `story-reply-${comment.id}` : "story-reply"}
      storyAction="reply"
      onSave={async ({ body, image, identity }) => {
        saveStoryDiscussionReply(novel, {
          postId,
          parentId: comment && comment.id !== postId ? comment.id : undefined,
          body,
          author: identity.name,
          avatar: identity.avatar,
          authorRole: identity.role,
          image: image ? await readCommunityImage(image) : undefined,
        });
      }}
    />
  );
}

type StoryRepliesByParent = Map<string | undefined, StoryDiscussionReply[]>;

function StoryReplyTree({ novel, postId, replies, parentAuthor }: { novel: NovelDetails; postId: string; replies: StoryDiscussionReply[]; parentAuthor?: string }) {
  const groups: StoryRepliesByParent = new Map();
  for (const reply of [...replies].sort((a, b) => a.createdAt - b.createdAt)) {
    const siblings = groups.get(reply.parentId);
    if (siblings) siblings.push(reply);
    else groups.set(reply.parentId, [reply]);
  }
  return <StoryReplyList novel={novel} postId={postId} groups={groups} parentAuthor={parentAuthor} depth={parentAuthor === undefined ? 0 : 1} />;
}

function StoryReplyList({ novel, postId, groups, parentId, parentAuthor, depth }: {
  novel: NovelDetails;
  postId: string;
  groups: StoryRepliesByParent;
  parentId?: string;
  parentAuthor?: string;
  depth: number;
}) {
  const replies = groups.get(parentId);
  if (!replies?.length) return null;

  return (
    <CommunityCommentList parentAuthor={parentAuthor} depth={depth}>
      {replies.map((reply) => (
        <li className="py-ds-3" key={reply.id}>
          <CommunityCommentRow
            comment={reply}
            contextId={storyDiscussionContext(novel)}
            localAuthor={!reply.id.startsWith("sample-")}
            metadata={<DiscussionMetadata role={reply.authorRole} createdAt={reply.createdAt} />}
            actions={<HeartButton storageKey={storyDiscussionHeartKey(novel, "reply", reply.id)} label="ถูกใจคำตอบ" count={reply.likes} />}
            reply={<StoryReplyForm novel={novel} postId={postId} comment={reply} />}
          />
          <StoryReplyList novel={novel} postId={postId} groups={groups} parentId={reply.id} parentAuthor={reply.author} depth={depth + 1} />
        </li>
      ))}
    </CommunityCommentList>
  );
}

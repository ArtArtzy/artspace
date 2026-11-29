import Image from "next/image";
import CommunityPostInteractions from "@/components/CommunityPostInteractions";
import CommunitySpoilerText from "@/components/CommunitySpoilerText";
import CommunityTagLinks from "@/components/CommunityTagLinks";
import ContentReportButton from "@/components/ContentReportButton";
import DiscussionProfileAvatar from "@/components/DiscussionProfileAvatar";
import { formatThreadViews, type FeedPost } from "@/components/CommunityFeed";
import { getCommunityReplies } from "@/data/communityReplies";
import { isLocalCommunityThread, type CommunityRoom } from "@/data/communityRooms";
import { communityThreadTime } from "@/data/communityThreadTime";
import { metricValue } from "@/data/storyMetrics";

export default function CommunityPostContent({ post, room }: { post: FeedPost; room?: CommunityRoom }) {
  const { slug } = post;
  const replies = getCommunityReplies(slug);
  const localAttachment = post.image?.startsWith("data:") ?? false;

  return (
    <section className="mx-auto max-w-5xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <article className="ds-card min-w-0 p-5 sm:p-7">
        <header className="flex flex-wrap items-center gap-3">
          <DiscussionProfileAvatar author={post.user} avatar={post.avatar} localAuthor={isLocalCommunityThread(slug)} size={40} />
          <div className="min-w-0">
            <p className="break-words text-sm font-medium text-white">
              {post.user}
              {post.authorRole && <span className="ml-ds-2 text-ds-meta text-arn-accent-soft">{post.authorRole}</span>}
            </p>
            <p className="mt-0.5 text-ds-meta text-arn-muted">{room ? "อัปเดตล่าสุด " : ""}{communityThreadTime(post)}</p>
          </div>
          <span className={`ml-1 rounded-md px-2.5 py-1 text-[10px] font-semibold ${post.badgeClass}`}>{post.badge}</span>
          <div className="ml-auto"><ContentReportButton target={{ kind: "thread", id: slug, context: post.title }} /></div>
        </header>

        <h1 className="mt-5 text-2xl font-semibold leading-tight text-white sm:text-3xl">{post.title}</h1>
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-white/70"><CommunitySpoilerText text={post.body} /></p>

        <div className="mt-5">
          {room ? <CommunityTagLinks room={room} tags={post.tags} /> : (
            <div className="flex flex-wrap gap-ds-2">
              {post.tags.map((tag) => <span key={tag} className="rounded-full border border-arn-border px-ds-3 py-ds-1 text-ds-meta text-arn-muted">#{tag.replace(/^#/, "")}</span>)}
            </div>
          )}
        </div>

        {post.image && (
          <div className={`relative mt-ds-6 max-h-[520px] overflow-hidden rounded-ds-md border border-arn-border bg-arn-surface-soft ${localAttachment ? "aspect-video w-full" : "aspect-[4/5] sm:w-[320px]"}`}>
            <Image alt={post.imageAlt ?? "ภาพประกอบโพสต์"} className={localAttachment ? "object-contain" : "object-cover"} fill sizes={localAttachment ? "(max-width: 1024px) 100vw, 960px" : "(max-width: 640px) 100vw, 320px"} src={post.image} unoptimized={localAttachment} />
          </div>
        )}

        {post.gallery && (
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {post.gallery.map((item, index) => (
              <div className="min-w-0" key={item.image}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-[#14221c]">
                  <Image alt={`${post.galleryAlt ?? "ภาพปกนิยาย"} ${index + 1}`} className="object-cover" fill sizes="(max-width: 640px) 45vw, 260px" src={item.image} />
                </div>
                <p className="mt-2 line-clamp-2 text-center text-xs leading-4 text-white/75">{item.title}</p>
              </div>
            ))}
          </div>
        )}

        <CommunityPostInteractions slug={slug} likes={metricValue(post.likes)} views={formatThreadViews(post.views)} seedComments={replies} />
      </article>
    </section>
  );
}

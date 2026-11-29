import { notFound } from "next/navigation";
import CompactPageHeader from "@/components/CompactPageHeader";
import CommunityPostContent from "@/components/CommunityPostContent";
import LocalCommunityPost from "@/components/LocalCommunityPost";
import { communityThreadPosts, findCommunityThreadRoom } from "@/components/CommunityFeed";
import Footer from "@/components/Footer";
import { communitySectionHref, isLocalCommunityThread } from "@/data/communityRooms";

type CommunityPostPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return communityThreadPosts.map((post) => ({ slug: post.slug }));
}

export default async function CommunityPostPage({ params }: CommunityPostPageProps) {
  const { slug } = await params;
  const post = communityThreadPosts.find((item) => item.slug === slug);

  if (!post && !isLocalCommunityThread(slug)) notFound();
  const room = post ? findCommunityThreadRoom(slug) : undefined;

  return (
    <div className="ds-page-shell min-h-screen">
      {post ? (
        <>
          <CompactPageHeader backHref={communitySectionHref(room ?? "general")} backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="กระทู้ชุมชน" title={post.title} sticky />
          <main><CommunityPostContent post={post} room={room} /></main>
        </>
      ) : <LocalCommunityPost slug={slug} />}
      <Footer responsive />
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DiscussionReaderProfile from "@/components/DiscussionReaderProfile";
import { getCommentAvatar } from "@/data/commentAvatars";
import { getDiscussionReaderProfile } from "@/data/discussionReaderProfiles";
import { getWriterDirectory } from "@/data/writerPortfolio";

export const metadata: Metadata = { title: "โปรไฟล์ผู้อ่าน | ARN SPACE" };

export default async function ReaderProfilePage({ searchParams }: { searchParams: Promise<{ name?: string; avatar?: string; local?: string }> }) {
  const { name, avatar, local } = await searchParams;
  if (typeof name !== "string" || !name.trim()) notFound();
  const image = typeof avatar === "string" && avatar.startsWith("/images/") ? avatar : undefined;
  const localAuthor = local === "1";
  const following = getDiscussionReaderProfile(name).following ?? [];
  const directory = localAuthor || following.length ? getWriterDirectory() : [];
  const writers = localAuthor ? directory : following.flatMap(penName => {
    const writer = directory.find(entry => entry.name === penName);
    return writer ? [writer] : [];
  });

  return <DiscussionReaderProfile avatar={getCommentAvatar(name, image)} localAuthor={localAuthor} name={name} writersForFollowing={writers.map(({ name, image, href }) => ({ name, image, href }))} />;
}

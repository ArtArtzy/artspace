"use client";

import { faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import { ProfileBioContent } from "@/components/ProfileBioEditor";
import ProfilePenNames from "@/components/ProfilePenNames";
import ProfileWrittenWorks from "@/components/ProfileWrittenWorks";
import PublicProfileBadges from "@/components/PublicProfileBadges";
import PublicProfileActions from "@/components/PublicProfileActions";
import usePostingIdentity from "@/components/usePostingIdentity";
import { getDiscussionReaderProfile } from "@/data/discussionReaderProfiles";
import { profileBadges } from "@/data/profileBadges";
import { messagesHref } from "@/data/reader-messages";
import { readReaderBio, readerAccountName, sampleReaderBio, type ReaderBio } from "@/data/reader-preferences";
import { findDraftWriter } from "@/data/reader-profile";
import { readManagedPreviewProjects } from "@/data/writer-drafts";
import { getWriterFollowedAt, isWriterFollowed, subscribeWriterFollows } from "@/data/writer-follows";
import type { WriterPreviewProject } from "@/data/writer-projects";
import type { FollowingWriter } from "@/data/writerPortfolio";
import styles from "./ReaderProfile.module.css";

type ProfileWriter = Pick<FollowingWriter, "name" | "image" | "href">;

export default function DiscussionReaderProfile({ name, avatar, localAuthor, writersForFollowing }: {
  name: string;
  avatar: string;
  localAuthor: boolean;
  writersForFollowing: ProfileWriter[];
}) {
  const { reader, writers } = usePostingIdentity();
  const writer = localAuthor ? writers.find(pen => pen.name === name || pen.previousNames?.includes(name)) : undefined;
  const writerId = writer?.id;
  const isLocalReader = localAuthor && !writer && reader.name === name;
  const profile = writer ?? (isLocalReader ? reader : undefined);
  const displayName = profile?.name ?? name;
  const image = profile?.avatar ?? avatar;
  const role = writer ? "นักเขียน" : "ผู้อ่าน";
  const profileParams = new URLSearchParams({ name });
  const messageParams = new URLSearchParams({ reader: isLocalReader ? readerAccountName : displayName });
  if (localAuthor) profileParams.set("local", "1");
  if (image.startsWith("/images/")) {
    profileParams.set("avatar", image);
    messageParams.set("avatar", image);
  }
  const [projects, setProjects] = useState<WriterPreviewProject[]>([]);
  const [savedBio, setSavedBio] = useState<ReaderBio | null>(null);
  const [localFollowing, setLocalFollowing] = useState<ProfileWriter[] | null>(null);

  useEffect(() => {
    if (writerId) setProjects(readManagedPreviewProjects());
  }, [writerId]);

  useEffect(() => {
    if (isLocalReader) setSavedBio(readReaderBio() ?? sampleReaderBio);
  }, [isLocalReader]);

  useEffect(() => {
    if (!isLocalReader) return;

    function syncFollowing() {
      setLocalFollowing(writersForFollowing.filter(({ name }) => isWriterFollowed(name))
        .map(writer => ({ writer, followedAt: getWriterFollowedAt(writer.name) }))
        .sort((a, b) => b.followedAt - a.followedAt)
        .map(({ writer }) => writer));
    }

    syncFollowing();
    return subscribeWriterFollows(syncFollowing);
  }, [isLocalReader, writersForFollowing]);

  const publishedWorks = writer ? projects.filter(project => project.published > 0 && findDraftWriter(project, writers)?.id === writer.id) : [];
  const sample = getDiscussionReaderProfile(name);
  const bio = isLocalReader && savedBio?.text.trim() ? savedBio : null;
  const badges = profileBadges.filter(badge => isLocalReader ? badge.earned : !localAuthor && sample.badges?.includes(badge.name));
  const following = isLocalReader ? localFollowing : localAuthor ? [] : writersForFollowing;

  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <CompactPageHeader backHref="/community" backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context={`โปรไฟล์${role}`} title={displayName} />
      <main aria-labelledby="discussion-profile-name" className={`mx-auto w-full flex-1 space-y-ds-4 px-ds-4 pb-ds-12 pt-ds-4 md:px-ds-6 md:pt-ds-6 ${writer ? "max-w-5xl" : "max-w-3xl"}`}>
        <section className={`ds-card ${styles.hero}`}>
          <div className={styles.cover}>
            <Image alt="" className="object-cover" fill sizes={writer ? "(min-width: 1024px) 976px, 100vw" : "(min-width: 768px) 720px, 100vw"} src="/images/reader-welcome-bg.webp" />
            <div className={styles.coverShade} />
          </div>
          <div className={styles.profileInfo}>
            <Image alt="" className={styles.avatar} height={132} src={image} unoptimized={image.startsWith("data:")} width={132} />
            <div className={styles.bio}>
              <h1 className="text-ds-h2" id="discussion-profile-name">{displayName}</h1>
              <p className="mt-ds-1 text-ds-body-sm text-arn-accent-soft">{role}</p>
            </div>
            <PublicProfileActions
              messageHref={`${messagesHref}?${messageParams}`}
              name={displayName}
              path={`/readers?${profileParams}`}
              readerId={writer ? undefined : isLocalReader ? readerAccountName : name}
            />
          </div>
        </section>
        <section aria-labelledby="discussion-profile-bio" className="ds-card space-y-ds-2 p-ds-4">
          <h2 className="text-ds-h3" id="discussion-profile-bio">แนะนำตัว</h2>
          {bio ? <ProfileBioContent bio={bio} /> : (
            <p className="whitespace-pre-wrap break-words text-ds-body text-arn-muted">{sample.bio}</p>
          )}
        </section>
        <PublicProfileBadges badges={badges} />
        <section aria-labelledby="discussion-profile-following" className="ds-card space-y-ds-3 p-ds-4">
          <h2 className="flex items-center gap-ds-2 text-ds-h3" id="discussion-profile-following">
            <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faUsers} /> นักเขียนที่ติดตาม
          </h2>
          {following?.length ? (
            <ul className={styles.followingGrid}>
              {following.map(writer => (
                <li className="min-w-0" key={writer.href}>
                  <Link className={`ds-focus rounded-ds-sm ${styles.followingWriter}`} href={writer.href}>
                    <Image alt="" height={64} src={writer.image} width={64} />
                    <strong>{writer.name}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ds-body-sm text-arn-muted">{following ? "ยังไม่มีนักเขียนที่ติดตาม" : "กำลังโหลดรายชื่อนักเขียน"}</p>
          )}
        </section>
        {writer && (
          <>
            <ProfilePenNames drafts={[]} projects={publishedWorks} publicPath={`/readers?${profileParams}`} publicPreview writers={[writer]} />
            <ProfileWrittenWorks drafts={[]} projects={publishedWorks} publicPreview writers={[writer]} />
          </>
        )}
      </main>
      <Footer responsive />
    </div>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import CompactPageHeader from "@/components/CompactPageHeader";
import { myCommunityEventCardPrefix, myCommunityEventSource, myCommunityEventsHref } from "@/data/communityEvents";

export default function CommunityEventHeader({ slug, backHref, title }: { slug: string; backHref: string; title: string }) {
  const fromMyEvents = useSearchParams().get("from") === myCommunityEventSource;
  const href = fromMyEvents
    ? `${myCommunityEventsHref}#${myCommunityEventCardPrefix}${slug}`
    : backHref;

  return (
    <CompactPageHeader backHref={href} backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="กิจกรรมชุมชน" title={title} sticky />
  );
}

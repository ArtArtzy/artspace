"use client";

import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import CommunityEventSchedule from "@/components/CommunityEventSchedule";
import CommunityJoinedEventCard from "@/components/CommunityJoinedEventCard";
import useCommunityEventActivity from "@/components/useCommunityEventActivity";
import useHomeAuth from "@/components/useHomeAuth";
import {
  communityEvents,
  communityEventsHref,
  getCommunityEventStatus,
} from "@/data/communityEvents";

export default function CommunityEventsSidebar() {
  const isLoggedIn = useHomeAuth();
  const activity = useCommunityEventActivity();
  const ongoingJoinedEvents = communityEvents.filter(event => activity[event.slug] && getCommunityEventStatus(event) === "ongoing");

  return (
    <aside aria-label="ข้อมูลกิจกรรม" className="hidden space-y-ds-4 text-sm xl:block">
      <section className="ds-card p-ds-4" aria-labelledby="my-community-events">
        <h2 id="my-community-events" className="flex scroll-mt-24 items-center gap-ds-2 text-ds-h3">
          <FontAwesomeIcon icon={faUserGroup} className="text-arn-accent" /> กิจกรรมของฉัน
        </h2>
        {!isLoggedIn ? (
          <div className="mt-ds-3 rounded-ds-md border border-arn-border bg-arn-raised p-ds-4">
            <p className="text-ds-body text-arn-muted">เข้าสู่ระบบเพื่อดูกิจกรรมที่เข้าร่วมและความคืบหน้าของคุณ</p>
            <Link href={`/login?returnTo=${encodeURIComponent(communityEventsHref)}`} className="ds-button-primary mt-ds-3 inline-flex min-h-10 items-center px-ds-4 text-sm">เข้าสู่ระบบ</Link>
          </div>
        ) : ongoingJoinedEvents.length > 0 ? (
          <ul className="mt-ds-3 space-y-ds-3">
            {ongoingJoinedEvents.map(event => <CommunityJoinedEventCard key={event.slug} event={event} progress={activity[event.slug].progress} />)}
          </ul>
        ) : (
          <p className="mt-ds-3 text-ds-body-sm text-arn-muted">คุณยังไม่มีกิจกรรมที่กำลังเข้าร่วม</p>
        )}
      </section>

      <CommunityEventSchedule />
    </aside>
  );
}

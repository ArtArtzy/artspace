"use client";

import { faCalendarDays, faClockRotateLeft, faWaveSquare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useEffect } from "react";
import CommunityJoinedEventCard from "@/components/CommunityJoinedEventCard";
import useCommunityEventActivity from "@/components/useCommunityEventActivity";
import { communityEvents, getCommunityEventStatus, myCommunityEventCardPrefix, myCommunityEventsHref, myCommunityEventsTabId, type CommunityEvent } from "@/data/communityEvents";

const eventGroups = [
  { id: "ongoing", title: "กำลังเข้าร่วม", icon: faWaveSquare, columns: "md:grid-cols-2", emptyMessage: "คุณยังไม่มีกิจกรรมที่กำลังเข้าร่วม" },
  { id: "upcoming", title: "กำลังจะมาถึง", icon: faCalendarDays, columns: "grid-cols-1", emptyMessage: "คุณยังไม่ได้สมัครกิจกรรมที่กำลังจะมาถึง" },
  { id: "ended", title: "กิจกรรมที่ผ่านมา", icon: faClockRotateLeft, columns: "md:grid-cols-2 xl:grid-cols-3", emptyMessage: "ยังไม่มีประวัติกิจกรรมที่คุณเคยเข้าร่วม" },
] as const;

export default function CommunityMyEvents({ isLoggedIn }: { isLoggedIn: boolean | null }) {
  const activity = useCommunityEventActivity();

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    const isMyEventCard = isLoggedIn && targetId.startsWith(myCommunityEventCardPrefix);
    if (targetId !== myCommunityEventsTabId && !isMyEventCard) return;

    const target = document.getElementById(targetId);
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [isLoggedIn]);

  if (isLoggedIn !== true) {
    return (
      <section aria-labelledby="community-my-events-login" className="ds-section p-ds-5">
        <h2 className="text-ds-h2" id="community-my-events-login">กิจกรรมของฉัน</h2>
        <p className="mt-ds-2 text-ds-body text-arn-muted">เข้าสู่ระบบเพื่อดูกิจกรรมที่สมัครไว้ ความคืบหน้า และประวัติการเข้าร่วม</p>
        <Link className="ds-button-primary mt-ds-4 min-h-11 px-ds-4" href={`/login?returnTo=${encodeURIComponent(myCommunityEventsHref)}`}>เข้าสู่ระบบ</Link>
      </section>
    );
  }

  const events: Record<(typeof eventGroups)[number]["id"], CommunityEvent[]> = { ongoing: [], upcoming: [], ended: [] };
  for (const event of communityEvents) {
    if (!activity[event.slug]) continue;
    const status = getCommunityEventStatus(event);
    events[status === "open" ? "upcoming" : status].push(event);
  }

  events.ongoing.sort((a, b) => a.endsOn.localeCompare(b.endsOn));
  events.upcoming.sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  events.ended.sort((a, b) => b.endsOn.localeCompare(a.endsOn));

  return (
    <div className="space-y-ds-6">
      {eventGroups.map(({ id, title, icon, columns, emptyMessage }) => (
        <section aria-labelledby={`my-events-${id}`} className="space-y-ds-3" key={id}>
          <h2 className="flex items-center gap-ds-2 text-ds-h2" id={`my-events-${id}`}>
            <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-section-community" icon={icon} />
            {title} <span className="text-ds-body font-medium text-arn-muted">({events[id].length})</span>
          </h2>
          {events[id].length ? (
            <ul className={`grid gap-ds-3 text-ds-body-sm ${columns}`}>
              {events[id].map((event) => {
                const { progress, result } = activity[event.slug];
                return <CommunityJoinedEventCard event={event} key={event.slug} layout={id} progress={progress} result={result} />;
              })}
            </ul>
          ) : <p className="rounded-ds-md border border-arn-border bg-arn-surface px-ds-4 py-ds-3 text-ds-body-sm text-arn-muted">{emptyMessage}</p>}
        </section>
      ))}
    </div>
  );
}

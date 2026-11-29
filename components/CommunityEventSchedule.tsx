import { faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useId } from "react";
import { communityEventHref, formatCommunityEventDay, getNextCommunityEventMilestones } from "@/data/communityEvents";

const milestones = getNextCommunityEventMilestones().slice(0, 5);

export default function CommunityEventSchedule({ className = "" }: { className?: string }) {
  const headingId = useId();

  return (
    <section className={`ds-card p-ds-4 ${className}`} aria-labelledby={headingId}>
      <h2 id={headingId} className="flex items-center gap-ds-2 text-ds-h3">
        <FontAwesomeIcon aria-hidden="true" icon={faCalendarDays} className="text-arn-accent" /> กำหนดการถัดไป
      </h2>
      <ol className="mt-ds-3 border-l border-arn-border-strong">
        {milestones.map(({ event, day, time, label }) => {
          const displayDate = formatCommunityEventDay(day);
          return (
            <li key={event.slug} className="relative ml-ds-3 border-b border-arn-border last:border-b-0 before:absolute before:-left-[16px] before:top-[22px] before:size-[7px] before:rounded-full before:bg-arn-accent">
              <Link href={communityEventHref(event.slug)} className="ds-focus grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-ds-3 py-ds-3 hover:text-arn-accent">
                <time dateTime={day} className="grid justify-items-center rounded-ds-md border border-arn-border bg-arn-raised px-1 py-1.5 leading-tight text-arn-text">
                  <span className="text-ds-h3">{displayDate.day}</span>
                  <span className="text-arn-muted">{displayDate.month}</span>
                </time>
                <div className="space-y-1">
                  <p className="font-medium text-arn-accent">{label}</p>
                  <p className="font-semibold">{event.title}</p>
                  {time && <p className="text-arn-muted">{time}</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

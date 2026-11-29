import { faAward, faCalendarDays, faChevronRight, faCircleCheck, faDisplay, faFileLines, faLocationDot, faTrophy, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import type { EventParticipationResult } from "@/components/useCommunityEventActivity";
import { communityEventHref, communityEventResultsId, eventNumber, formatCommunityEventDate, formatCommunityEventPeriod, myCommunityEventCardPrefix, myCommunityEventSource, type CommunityEvent } from "@/data/communityEvents";

const cardStyle = "ds-focus group h-full rounded-ds-md border border-arn-border bg-arn-raised p-ds-3 transition-colors hover:border-arn-accent";
const detailStyle = "flex min-h-11 items-center justify-center gap-ds-2 rounded-ds-md border border-arn-border-strong bg-arn-surface px-ds-3 py-ds-2 font-medium text-arn-text group-hover:border-arn-accent group-hover:text-arn-accent";

const layouts = {
  ongoing: {
    panel: "sm:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)]",
    image: "aspect-[2/1] sm:aspect-auto sm:min-h-44",
    sizes: "(min-width: 1400px) 210px, (min-width: 768px) 17vw, (min-width: 640px) 30vw, 100vw",
  },
  upcoming: {
    panel: "sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] lg:grid-cols-[minmax(0,210px)_minmax(0,1fr)_auto] lg:items-center",
    image: "aspect-[2/1] sm:aspect-[7/4]",
    sizes: "(min-width: 1024px) 210px, (min-width: 640px) 28vw, 100vw",
  },
  ended: {
    panel: "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
    image: "min-h-32",
    sizes: "(min-width: 1400px) 136px, (min-width: 1280px) 11vw, (min-width: 768px) 16vw, 30vw",
  },
} as const;

function EventProgress({ event, progress, label }: { event: CommunityEvent; progress: number; label?: string }) {
  const { goal } = event;
  if (!goal) return null;

  const percent = Math.round(progress / goal.target * 100);
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-ds-2 text-arn-muted">
        <span>{label && label + " "}{eventNumber.format(progress)} / {eventNumber.format(goal.target)} {goal.unit}</span>
        <span className="font-medium text-arn-accent">{percent}%</span>
      </div>
      <progress max={goal.target} value={progress} aria-label={"ความคืบหน้า " + event.title} className="mt-ds-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-arn-soft [&::-moz-progress-bar]:bg-arn-accent [&::-webkit-progress-bar]:bg-arn-soft [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-arn-accent" />
    </div>
  );
}

export default function CommunityJoinedEventCard({ event, progress, result, layout = "sidebar" }: {
  event: CommunityEvent;
  progress: number;
  result?: EventParticipationResult;
  layout?: keyof typeof layouts | "sidebar";
}) {
  const { goal } = event;
  const detailHref = communityEventHref(event.slug);

  if (layout === "sidebar") {
    return (
      <li className="min-w-0">
        <Link href={detailHref} className={cardStyle + " block space-y-ds-3"}>
          <div className="flex min-h-11 items-center gap-ds-3 font-semibold text-arn-text group-hover:text-arn-accent">
            <Image src={event.image} alt="" width={54} height={44} className="aspect-[5/4] shrink-0 rounded-ds-sm object-cover" />
            <span className="min-w-0 flex-1">{event.title}</span>
            <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted" icon={faChevronRight} />
          </div>
          {goal && <EventProgress event={event} progress={progress} />}
          <p className="flex items-center gap-ds-2 text-arn-muted">
            <FontAwesomeIcon aria-hidden="true" icon={faCalendarDays} /> {goal ? "สิ้นสุด" : "วันที่จัด"} {formatCommunityEventDate(goal ? event.endsOn : event.startsOn)}
          </p>
        </Link>
      </li>
    );
  }

  const isOngoing = layout === "ongoing";
  const isUpcoming = layout === "upcoming";
  const isPast = layout === "ended";
  const showCompetitionResult = isPast && event.competition === true;
  const resultStatus = result?.status ?? (goal && progress >= goal.target ? "completed" : undefined);
  const badge = result?.badge;
  const eventDate = isPast ? event.endsOn : event.startsOn;
  const dateLabel = isOngoing ? formatCommunityEventPeriod(event) : formatCommunityEventDate(eventDate);
  const progressLabel = event.type === "การอ่าน" ? "อ่านแล้ว" : event.type === "การเขียน" ? "เขียนแล้ว" : undefined;
  const href = `${detailHref}?from=${myCommunityEventSource}${isPast ? `#${communityEventResultsId}` : ""}`;

  return (
    <li className="min-w-0">
      <Link href={href} id={myCommunityEventCardPrefix + event.slug} className={cardStyle + " grid scroll-mt-[236px] gap-ds-3 " + layouts[layout].panel}>
        <div className={"relative overflow-hidden rounded-ds-sm bg-arn-surface " + layouts[layout].image}>
          <Image src={event.image} alt="" fill sizes={layouts[layout].sizes} className="object-cover" />
        </div>

        <div className="flex min-w-0 flex-col gap-ds-2">
          <div className="space-y-ds-1">
            <span className="ds-chip border-arn-border-strong px-ds-2 text-ds-meta font-medium text-arn-accent-soft">{event.type}</span>
            <h3 className={"font-semibold leading-snug text-arn-text group-hover:text-arn-accent " + (isPast ? "text-ds-body" : "text-ds-h3")}>{event.title}</h3>
          </div>
          <p className="text-ds-body-sm text-arn-muted">{event.description}</p>

          {isPast && resultStatus && (
            <p className="flex items-start gap-ds-2 font-medium text-[var(--arn-status-success)]">
              <FontAwesomeIcon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" icon={faCircleCheck} />
              {resultStatus === "submitted" ? "ส่งผลงานเรียบร้อยแล้ว" : "ทำกิจกรรมสำเร็จ"}
            </p>
          )}
          {showCompetitionResult && (
            <p className="text-arn-muted">
              {result?.competitionOutcome ? <>ผลการประกวดของคุณ <span className="font-medium text-arn-text">{result.competitionOutcome}</span></> : "ยังไม่มีผลการประกวดของคุณ"}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-ds-4 gap-y-ds-1 text-arn-muted">
            <span className="flex items-start gap-ds-2">
              <FontAwesomeIcon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" icon={faCalendarDays} />
              {isOngoing ? <span>{dateLabel}</span> : <time dateTime={eventDate}>{isPast && "สิ้นสุด "}{dateLabel}{isUpcoming && event.time && (" · " + event.time)}</time>}
            </span>
            {isOngoing && event.participants > 0 && (
              <span className="flex items-center gap-ds-2">
                <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faUsers} />
                {eventNumber.format(event.participants)} คนเข้าร่วม
              </span>
            )}
            {isUpcoming && (
              <span className="flex items-center gap-ds-2">
                <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={event.mode === "ออนไลน์" ? faDisplay : faLocationDot} />
                {event.place ? event.mode + " · " + event.place : "กิจกรรม" + event.mode}
              </span>
            )}
          </div>

          {isOngoing && (
            <div className="mt-auto grid gap-ds-3 pt-ds-2">
              {goal && <EventProgress event={event} progress={progress} label={progressLabel} />}
              <span className={detailStyle}>รายละเอียด <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faChevronRight} /></span>
            </div>
          )}
        </div>

        {isUpcoming && (
          <div className="flex flex-wrap items-center gap-ds-2 sm:col-span-2 lg:col-span-1 lg:justify-end">
            <span className="ds-chip gap-ds-1 border-arn-border-strong px-ds-2 text-ds-meta font-medium text-arn-accent-soft">
              <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0" icon={faCircleCheck} /> ลงทะเบียนแล้ว
            </span>
            <span className={detailStyle}>รายละเอียด <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faChevronRight} /></span>
          </div>
        )}

        {isPast && (
          <div className="col-span-2 flex min-h-11 items-center gap-ds-2 self-end rounded-ds-md border border-arn-border-strong bg-arn-surface px-ds-3 py-ds-2 group-hover:border-arn-accent">
            <FontAwesomeIcon aria-hidden="true" className={"h-5 w-5 shrink-0 " + (badge || showCompetitionResult ? "text-[var(--arn-status-warning)]" : "text-arn-muted")} icon={showCompetitionResult ? faTrophy : badge ? faAward : faFileLines} />
            <div className="min-w-0 flex-1">
              {badge && <p className="text-ds-meta text-arn-muted">ได้รับ Badge <strong className="text-arn-text">{badge}</strong></p>}
              {(showCompetitionResult || !badge) && <p className="font-medium">{showCompetitionResult ? "ดูผลการประกวด" : "ดูสรุปกิจกรรม"}</p>}
            </div>
            <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted group-hover:text-arn-accent" icon={faChevronRight} />
          </div>
        )}
      </Link>
    </li>
  );
}

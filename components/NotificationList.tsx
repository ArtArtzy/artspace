"use client";

import Image from "next/image";
import Link from "next/link";
import { faArrowRight, faBookOpen, faCalendarDays, faGear, faMessage, faTrophy } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { notificationKinds, notifications, type NotificationItem } from "@/data/notifications";
import { markNotificationRead, useReadNotifications } from "./useReadNotifications";

const icons = {
  episode: faBookOpen, reply: faMessage,
  badge: faTrophy, event: faCalendarDays, feature: faGear,
};

function NotificationArt({ item }: { item: NotificationItem }) {
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-ds-md border border-arn-border bg-arn-raised text-arn-accent-soft">
      {item.image
        ? <Image alt="" className="h-full w-full object-cover" height={48} src={item.image} width={48} />
        : <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={icons[item.kind]} />}
    </span>
  );
}

export function NotificationRow({ item, read, compact = false, onNavigate }: {
  item: NotificationItem; read: boolean; compact?: boolean; onNavigate?: () => void;
}) {
  return (
    <Link
      className="group ds-focus flex items-start gap-ds-3 rounded-ds-sm px-ds-3 py-ds-3 transition-colors hover:bg-arn-raised focus-visible:bg-arn-raised"
      href={item.href}
      onClick={() => markNotificationRead(item.id)}
      onAuxClick={event => { if (event.button === 1) markNotificationRead(item.id); }}
      onNavigate={onNavigate}
    >
      <NotificationArt item={item} />
      <span className="min-w-0 flex-1 break-words">
        <span className="block text-ds-body-sm font-semibold text-arn-text group-hover:text-arn-accent-soft">{item.title}</span>
        <span className={`mt-ds-1 block text-ds-body-sm text-arn-muted ${compact ? "line-clamp-1" : ""}`}>{item.description}</span>
        <span className="mt-ds-1 block text-ds-caption text-arn-muted">{compact ? item.time : `${notificationKinds[item.kind]} · ${item.time}`}</span>
      </span>
      {!read && <span className="mt-ds-2 h-2 w-2 shrink-0 rounded-full bg-arn-accent"><span className="sr-only">ยังไม่ได้อ่าน</span></span>}
      {!compact && <FontAwesomeIcon aria-hidden="true" className="mt-ds-2 h-3.5 w-3.5 shrink-0 text-arn-accent" icon={faArrowRight} />}
    </Link>
  );
}

export function NotificationsList() {
  const readIds = useReadNotifications();
  const unread = notifications.filter(item => !readIds.has(item.id)).length;
  return (
    <>
      <p className="text-ds-body-sm text-arn-muted" role="status">{unread ? `ยังไม่ได้อ่าน ${unread} รายการ` : "อ่านการแจ้งเตือนครบแล้ว"}</p>
      <ul aria-label="รายการแจ้งเตือนทั้งหมด" className="ds-card divide-y divide-arn-border p-ds-2 md:p-ds-3" role="list">
        {notifications.map(item => <li key={item.id}><NotificationRow item={item} read={readIds.has(item.id)} /></li>)}
      </ul>
    </>
  );
}


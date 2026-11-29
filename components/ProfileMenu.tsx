"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { faArrowLeft, faArrowRightArrowLeft, faArrowRightFromBracket, faBook, faCalendarDays, faCheck, faChevronRight, faEnvelope, faGear, faHeart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { myCommunityEventsHref, myCommunityEventsTabId } from "@/data/communityEvents";
import { messagesHref } from "@/data/reader-messages";
import type { PostingIdentity } from "@/data/reader-profile";

const row = "ds-focus flex min-h-11 w-full items-center gap-ds-3 rounded-ds-sm px-ds-2 text-left text-ds-body-sm font-medium transition-colors hover:bg-arn-soft";
const icon = "h-4 w-4 shrink-0 text-arn-muted";

const actions = [
  { href: "/read?bookshelf=all", label: "ชั้นหนังสือของฉัน", icon: faBook },
  { href: "/following", label: "กำลังติดตาม", icon: faHeart },
  { href: messagesHref, label: "กล่องข้อความ", icon: faEnvelope },
  { href: `${myCommunityEventsHref}#${myCommunityEventsTabId}`, label: "กิจกรรมของฉัน", icon: faCalendarDays },
];

function IdentityOption({ profile, selected, onSelect }: {
  profile: PostingIdentity;
  selected: boolean;
  onSelect: (profile: PostingIdentity) => void;
}) {
  return (
    <button aria-pressed={selected} className={`${row} min-h-14 rounded-ds-md border py-ds-2 ${selected ? "border-arn-accent bg-arn-soft" : "border-transparent"}`} onClick={() => onSelect(profile)} type="button">
      <Image alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" height={44} src={profile.avatar} width={44} />
      <span className="min-w-0 flex-1">
        <span className="block break-words text-ds-body font-semibold">{profile.name}</span>
        <span className="block text-ds-body-sm text-arn-muted">{profile.role}</span>
      </span>
      <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? "border-arn-accent bg-arn-accent text-arn-accent-ink" : "border-arn-muted"}`}>
        {selected && <FontAwesomeIcon className="h-3 w-3" icon={faCheck} />}
      </span>
    </button>
  );
}

export default function ProfileMenu({ id, identity, reader, writers, onClose, onSelect, onRequestLogout, unreadMessageCount }: {
  id: string;
  identity: PostingIdentity;
  reader: PostingIdentity;
  writers: PostingIdentity[];
  onClose: () => void;
  onSelect: (profile: PostingIdentity) => void;
  onRequestLogout: () => void;
  unreadMessageCount: number;
}) {
  const [switching, setSwitching] = useState(false);
  const switchButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    (switching ? backButton : switchButton).current?.focus({ preventScroll: true });
  }, [switching]);

  return (
    <nav aria-label={switching ? "สลับโปรไฟล์" : "เมนูโปรไฟล์"} id={id} data-home-profile-menu className="ds-card absolute right-0 top-[calc(100%+18px)] z-50 max-h-[calc(100dvh-7rem)] w-96 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-ds-lg border-arn-border-strong bg-arn-raised p-ds-3 text-arn-text max-xl:fixed max-xl:right-ds-4 max-xl:top-[82px]">
      {switching ? (
        <>
          <div className="mb-ds-3 flex items-center gap-ds-2 border-b border-arn-border-strong pb-ds-2">
            <button aria-label="กลับไปเมนูโปรไฟล์" className="ds-focus grid h-11 w-11 shrink-0 place-items-center rounded-ds-sm hover:bg-arn-soft" onClick={() => setSwitching(false)} ref={backButton} type="button">
              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faArrowLeft} />
            </button>
            <h2 className="text-ds-h3">สลับโปรไฟล์</h2>
          </div>
          <p className="mb-ds-2 text-ds-body-sm font-medium text-arn-muted">โปรไฟล์ผู้อ่าน</p>
          <IdentityOption onSelect={onSelect} profile={reader} selected={identity.id === reader.id} />
          <p className="mb-ds-2 mt-ds-4 text-ds-body-sm font-medium text-arn-muted">นามปากกาของฉัน ({writers.length})</p>
          <ul className="divide-y divide-arn-border">
            {writers.map((writer) => (
              <li className="py-ds-1" key={writer.id}>
                <IdentityOption onSelect={onSelect} profile={writer} selected={identity.id === writer.id} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="mb-ds-2 flex items-center gap-ds-3 px-ds-2 py-ds-2">
            <Image alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" height={48} src={identity.avatar} width={48} />
            <span className="min-w-0 flex-1">
              <span className="block break-words text-ds-body font-semibold">{identity.name}</span>
              <span className="block text-ds-body-sm text-arn-muted">{identity.role}</span>
            </span>
          </div>
          <button className={`${row} rounded-ds-md border border-arn-border-strong bg-arn-soft py-ds-2 hover:border-arn-accent`} onClick={() => setSwitching(true)} ref={switchButton} type="button">
            <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-arn-accent" icon={faArrowRightArrowLeft} />
            <span className="min-w-0 flex-1">
              <span className="block text-ds-body font-semibold">สลับโปรไฟล์</span>
              <span className="block text-ds-body-sm text-arn-muted">{writers.length} นามปากกา</span>
            </span>
            <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted" icon={faChevronRight} />
          </button>
          <Link className={`${row} mt-ds-2`} href="/profile#profile-pen-names" onNavigate={onClose}>
            <FontAwesomeIcon aria-hidden="true" className={icon} icon={faGear} />
            จัดการโปรไฟล์
          </Link>
        </>
      )}

      <div className="my-ds-3 border-t border-arn-border-strong pt-ds-2">
        {actions.map(({ href, label, icon: actionIcon }) => (
          <Link className={row} href={href} key={href} onNavigate={onClose}>
            <FontAwesomeIcon aria-hidden="true" className={icon} icon={actionIcon} />
            {label}
            {href === messagesHref && unreadMessageCount > 0 && (
              <span className="ml-auto inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-arn-accent px-ds-1 text-ds-meta font-semibold text-arn-accent-ink">
                <span className="sr-only">ยังไม่ได้อ่าน </span>{unreadMessageCount}
              </span>
            )}
          </Link>
        ))}
      </div>
      <div className="border-t border-arn-border-strong pt-ds-2">
        <Link className={row} href="/account/settings" onNavigate={onClose}>
          <FontAwesomeIcon aria-hidden="true" className={icon} icon={faGear} />
          ตั้งค่าบัญชี
        </Link>
        <button className={`${row} text-[var(--arn-status-danger)]`} onClick={onRequestLogout} type="button">
          <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faArrowRightFromBracket} />
          ออกจากระบบ
        </button>
      </div>
    </nav>
  );
}

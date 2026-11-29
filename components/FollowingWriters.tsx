"use client";

import { faArrowRight, faBookOpen, faHeart, faMagnifyingGlass, faUserMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import useHomeAuth from "@/components/useHomeAuth";
import { getWriterFollowedAt, isWriterFollowed, setWriterFollowed, subscribeWriterFollows } from "@/data/writer-follows";
import type { FollowingWriter } from "@/data/writerPortfolio";

type FollowedWriter = FollowingWriter & { followedAt: number };

function UnfollowDialog({ writer, onClose }: { writer: FollowingWriter; onClose: (confirmed: boolean) => void }) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    }
  }, []);

  function confirmUnfollow() {
    if (setWriterFollowed(writer.name, false)) {
      dialogRef.current?.close("confirmed");
    } else {
      setFailed(true);
    }
  }

  return (
    <dialog
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="ds-section fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto overscroll-contain border-arn-border-strong bg-arn-raised p-ds-5 text-arn-text shadow-ds-floating backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:p-ds-6"
      onClose={event => onClose(event.currentTarget.returnValue === "confirmed")}
      ref={dialogRef}
    >
      <div className="relative mx-auto w-fit">
        <Image alt="" className="h-16 w-16 rounded-full border border-arn-border-strong object-cover" height={64} src={writer.image} width={64} />
        <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border border-arn-border-strong bg-arn-canvas text-[var(--arn-status-danger)]">
          <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faUserMinus} />
        </span>
      </div>
      <h2 className="mt-ds-4 text-center text-ds-h2" id={titleId}>เลิกติดตามนามปากกา?</h2>
      <p className="mt-ds-2 break-words text-center text-ds-body-sm text-arn-muted" id={descriptionId}>
        <strong className="font-semibold text-arn-text">{writer.name}</strong> จะถูกนำออกจากรายการกำลังติดตามของคุณ
      </p>
      {failed && <p className="mt-ds-3 text-center text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">เลิกติดตามไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
      <div className="mt-ds-5 grid grid-cols-2 gap-ds-3">
        <button className="ds-button-secondary min-h-11 px-ds-2 text-ds-body-sm" onClick={() => dialogRef.current?.close()} ref={cancelRef} type="button">ยกเลิก</button>
        <button className="ds-button-primary min-h-11 border-[var(--arn-status-danger)] bg-[var(--arn-status-danger)] px-ds-2 text-ds-body-sm text-arn-canvas hover:border-[var(--arn-status-danger)] hover:bg-[color-mix(in_srgb,var(--arn-status-danger)_84%,var(--arn-color-text-primary))]" onClick={confirmUnfollow} type="button">เลิกติดตาม</button>
      </div>
    </dialog>
  );
}

export default function FollowingWriters({ directory }: { directory: FollowingWriter[] }) {
  const loggedIn = useHomeAuth();
  const [writers, setWriters] = useState<FollowedWriter[]>();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [pendingUnfollow, setPendingUnfollow] = useState<FollowingWriter>();
  const countRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!loggedIn) return;
    const sync = () => setWriters(directory.filter(writer => isWriterFollowed(writer.name))
      .map(writer => ({ ...writer, followedAt: getWriterFollowedAt(writer.name) })));
    sync();
    return subscribeWriterFollows(sync);
  }, [directory, loggedIn]);

  if (loggedIn === false) {
    return (
      <div className="ds-card space-y-ds-3 bg-arn-raised p-ds-6">
        <p className="text-ds-body text-arn-muted">เข้าสู่ระบบเพื่อดูนามปากกาที่คุณติดตาม</p>
        <Link className="ds-button-primary inline-flex min-h-11 items-center px-ds-4 text-ds-body-sm" href="/login?returnTo=%2Ffollowing">เข้าสู่ระบบ</Link>
      </div>
    );
  }

  if (loggedIn === null || !writers) {
    return <p className="text-ds-body-sm text-arn-muted" role="status">กำลังโหลดรายการ</p>;
  }

  const search = query.trim().replace(/^@/, "").toLocaleLowerCase("th");
  const visibleWriters = writers.filter(({ name, username }) =>
    name.toLocaleLowerCase("th").includes(search) || username.toLocaleLowerCase("th").includes(search),
  );
  if (sort === "recent") visibleWriters.sort((first, second) => second.followedAt - first.followedAt);
  if (sort === "works") visibleWriters.sort((first, second) => second.workCount - first.workCount);

  return (
    <section aria-label="นามปากกาที่ติดตาม" className="flex flex-col gap-ds-4">
      <div className="flex flex-wrap items-center justify-between gap-ds-3">
        <p aria-live="polite" className="text-ds-body-sm text-arn-muted" ref={countRef} tabIndex={-1}>
          กำลังติดตาม <strong className="font-semibold text-arn-accent">{writers.length}</strong> นามปากกา
          {search && ` · พบ ${visibleWriters.length} รายการ`}
        </p>
        {writers.length > 0 && (
          <div className="flex w-full flex-wrap items-center gap-ds-3 md:w-auto">
            <div className="relative w-full sm:w-64">
              <FontAwesomeIcon aria-hidden="true" className="pointer-events-none absolute left-ds-3 top-1/2 h-4 w-4 -translate-y-1/2 text-arn-muted" icon={faMagnifyingGlass} />
              <input
                aria-label="ค้นหานามปากกาหรือชื่อผู้ใช้"
                className="ds-input min-h-11 w-full pl-ds-8 pr-ds-3 text-ds-body-sm"
                onChange={event => setQuery(event.target.value)}
                placeholder="ค้นหานามปากกาหรือชื่อผู้ใช้"
                type="search"
                value={query}
              />
            </div>
            <select aria-label="เรียงลำดับนามปากกา" className="ds-input min-h-11 w-full px-ds-3 text-ds-body-sm sm:w-auto" onChange={event => setSort(event.target.value)} value={sort}>
              <option value="recent">ติดตามล่าสุด</option>
              <option value="name">ตามชื่อนามปากกา</option>
              <option value="works">จำนวนผลงาน</option>
            </select>
          </div>
        )}
      </div>
      {writers.length ? (
        visibleWriters.length ? (
          <ul className="grid gap-ds-3 md:grid-cols-2 xl:grid-cols-3">
            {visibleWriters.map(writer => (
              <li className="ds-card flex min-w-0 flex-col justify-between gap-ds-4 border-arn-border-strong bg-arn-raised bg-none p-ds-4" key={writer.name}>
                <div className="flex min-w-0 items-center gap-ds-3">
                  <Image alt="" className="h-16 w-16 shrink-0 rounded-full border border-arn-border-strong object-cover sm:h-20 sm:w-20" height={80} src={writer.image} width={80} />
                  <div className="min-w-0 space-y-ds-1">
                    <h2 className="break-words text-ds-h3">{writer.name}</h2>
                    <p className="break-words text-ds-body-sm text-arn-muted">@{writer.username}</p>
                    <p className="flex items-center gap-ds-2 text-ds-body-sm text-arn-muted">
                      <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faBookOpen} /> {writer.workCount} ผลงาน
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-ds-3">
                  <Link aria-label={`ดูโปรไฟล์ ${writer.name}`} className="ds-button-secondary inline-flex min-h-11 items-center justify-center gap-ds-2 border-arn-accent px-ds-2 text-center text-ds-body-sm text-arn-accent hover:bg-arn-soft" href={writer.href}>
                    <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faBookOpen} /> ดูโปรไฟล์ <FontAwesomeIcon aria-hidden="true" className="hidden h-3 w-3 shrink-0 sm:block" icon={faArrowRight} />
                  </Link>
                  <button aria-haspopup="dialog" aria-label={`เลิกติดตาม ${writer.name}`} className="ds-button-secondary inline-flex min-h-11 items-center justify-center gap-ds-2 bg-arn-surface px-ds-2 text-center text-ds-body-sm" onClick={() => setPendingUnfollow(writer)} type="button">
                    <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faUserMinus} /> เลิกติดตาม
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="ds-card bg-arn-raised p-ds-6 text-ds-body text-arn-muted">ไม่พบนามปากกาที่ตรงกับคำค้น</p>
      ) : (
        <div className="ds-card flex flex-col items-start gap-ds-3 bg-arn-raised p-ds-6">
          <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 text-arn-accent" icon={faHeart} />
          <p className="text-ds-body text-arn-muted">คุณยังไม่ได้ติดตามนามปากกาใด</p>
          <Link className="ds-button-secondary inline-flex min-h-11 items-center px-ds-4 text-ds-body-sm" href="/writers">สำรวจนักเขียน</Link>
        </div>
      )}
      {pendingUnfollow && (
        <UnfollowDialog writer={pendingUnfollow} onClose={confirmed => {
          setPendingUnfollow(undefined);
          if (confirmed) countRef.current?.focus({ preventScroll: true });
        }} />
      )}
    </section>
  );
}

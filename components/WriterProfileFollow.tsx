"use client";

import Link from "next/link";
import { faCheck, faUserPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useHomeAuth from "@/components/useHomeAuth";
import useWriterFollow from "@/components/useWriterFollow";

type WriterProfileFollowProps = {
  author: string;
  path: string;
};

export default function WriterProfileFollow({ author, path }: WriterProfileFollowProps) {
  const isLoggedIn = useHomeAuth() === true;
  const { followed, toggleFollow } = useWriterFollow(author, isLoggedIn);
  const className = `${followed ? "ds-button-secondary text-arn-accent-soft" : "ds-button-primary"} inline-flex min-h-11 items-center justify-center gap-ds-2 whitespace-nowrap px-ds-3 text-ds-body-sm`;
  const accessibleLabel = `ติดตามนามปากกา ${author}`;
  const text = followed ? "กำลังติดตาม" : "ติดตาม";
  const label = <><FontAwesomeIcon aria-hidden="true" icon={followed ? faCheck : faUserPlus} /> {text}</>;

  return isLoggedIn ? (
    <button aria-label={accessibleLabel} aria-pressed={followed} className={className} onClick={toggleFollow} type="button">
      {label}
    </button>
  ) : (
    <Link aria-label={accessibleLabel} className={className} href={`/login?returnTo=${encodeURIComponent(path)}`}>{label}</Link>
  );
}

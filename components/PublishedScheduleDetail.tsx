"use client";

import Image from "next/image";
import Link from "next/link";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import { useWriterScheduleItems } from "@/data/writer-schedule-store";
import { scheduleBuddhistDate, scheduleReturnHref, type Publication, type ScheduleView } from "@/data/writer-schedule";

const numberFormat = new Intl.NumberFormat("th-TH");

export default function PublishedScheduleDetail({ initial, project, view, storyHref }: {
  initial: Publication;
  project: { title: string; cover: string };
  view: ScheduleView;
  storyHref?: string;
}) {
  const { items, loaded } = useWriterScheduleItems();
  const publication = initial.status === "published"
    ? initial
    : items.find(item => item.id === initial.id && item.status === "published");
  const backHref = scheduleReturnHref(view);

  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <CompactPageHeader backHref={backHref} backLabel="กลับตารางเผยแพร่" brandHref="/" context="ตารางเผยแพร่" title={project.title} sticky />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-ds-4 px-ds-4 py-ds-6 md:px-ds-6 md:py-ds-10">
        {publication ? <article aria-labelledby="published-chapter-title" className="ds-card space-y-ds-5 p-ds-4 md:p-ds-6">
          <header className="flex items-start gap-ds-3 md:gap-ds-5">
            <Image alt="" className="aspect-[3/4] w-16 shrink-0 rounded-ds-md object-cover md:w-24" src={project.cover} width={96} height={128} sizes="(min-width: 768px) 96px, 64px" />
            <div className="min-w-0 space-y-ds-2">
              <span className="ds-chip gap-ds-1 px-ds-2 text-arn-accent">เผยแพร่แล้ว</span>
              <p className="break-words text-ds-body-sm text-arn-muted">{project.title} · ตอนที่ {publication.chapter}</p>
              <h1 id="published-chapter-title" className="break-words text-ds-h2">{publication.title}</h1>
            </div>
          </header>

          <dl className="grid grid-cols-2 gap-ds-3 border-t border-arn-border pt-ds-4 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <dt className="text-ds-meta text-arn-muted">วันเวลาเผยแพร่</dt>
              <dd className="mt-ds-1 text-ds-body-sm">
                <time dateTime={`${publication.date}T${publication.time}:00+07:00`}>{scheduleBuddhistDate(publication.date)} · {publication.time} น.</time>
              </dd>
            </div>
            <div>
              <dt className="text-ds-meta text-arn-muted">การเข้าถึง</dt>
              <dd className="mt-ds-1 text-ds-body-sm">{publication.access === "public" ? "สาธารณะ" : "เฉพาะสมาชิก"}</dd>
            </div>
            <div>
              <dt className="text-ds-meta text-arn-muted">ยอดวิว</dt>
              <dd className="mt-ds-1 text-ds-body-sm tabular-nums">{numberFormat.format(publication.views)}</dd>
            </div>
            <div>
              <dt className="text-ds-meta text-arn-muted">ความคิดเห็น</dt>
              <dd className="mt-ds-1 text-ds-body-sm tabular-nums">{numberFormat.format(publication.comments)}</dd>
            </div>
          </dl>

          {storyHref && (
            <div className="flex flex-wrap gap-ds-2 border-t border-arn-border pt-ds-4">
              <Link className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" href={storyHref}>ดูรายละเอียดเรื่อง</Link>
            </div>
          )}
        </article> : (
          <div className="ds-card space-y-ds-3 p-ds-4 md:p-ds-6" role="status">
            <h1 className="text-ds-h2">{loaded ? "ยังไม่มีรายละเอียดการเผยแพร่" : "กำลังโหลดรายละเอียดการเผยแพร่"}</h1>
            {loaded && <Link className="ds-button-secondary min-h-11 px-ds-3" href={backHref}>กลับตารางเผยแพร่</Link>}
          </div>
        )}
      </main>
      <Footer responsive />
    </div>
  );
}

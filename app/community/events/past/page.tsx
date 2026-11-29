import type { Metadata } from "next";
import CompactPageHeader from "@/components/CompactPageHeader";
import CommunityPastEventCard from "@/components/CommunityPastEventCard";
import { pastCommunityEvents, pastCommunityEventsPreviewHref } from "@/data/communityEvents";

export const metadata: Metadata = {
  title: "กิจกรรมที่ผ่านมา | ARN SPACE",
  description: "รวมสรุปกิจกรรมและผลงานจากชุมชน ARN SPACE",
};

export default function PastCommunityEventsPage() {
  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref={pastCommunityEventsPreviewHref} backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="กิจกรรมชุมชน" title="กิจกรรมที่ผ่านมา" sticky />
      <main className="mx-auto max-w-[1400px] px-ds-4 pb-ds-12 pt-ds-4 text-sm md:px-ds-6">
        <header className="mb-ds-6 space-y-ds-2">
          <h1 className="text-ds-h2 md:text-ds-h1">กิจกรรมที่ผ่านมา</h1>
          <p className="text-ds-body text-arn-muted">ย้อนดูไฮไลต์ ผลงาน และบทสรุปจากกิจกรรมชุมชน</p>
        </header>
        {pastCommunityEvents.length ? (
          <ul aria-label="กิจกรรมที่ผ่านมา เรียงจากล่าสุด" className="grid gap-ds-4 sm:grid-cols-2 lg:grid-cols-3">
            {pastCommunityEvents.map(event => (
              <li key={event.slug}><CommunityPastEventCard event={event} showDescription /></li>
            ))}
          </ul>
        ) : <p className="ds-card p-ds-5 text-arn-muted">ยังไม่มีกิจกรรมที่ผ่านมา</p>}
      </main>
    </div>
  );
}

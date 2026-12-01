import type { Metadata } from "next";
import TopMenu from "@/components/TopMenu";
import Footer from "@/components/Footer";
import WriterSchedule from "@/components/WriterSchedule";
import { getPublicationReaderLinks } from "@/data/writer-schedule-reader";
import { initialSchedulePublications, readScheduleView, scheduleProjects, scheduleViewQuery } from "@/data/writer-schedule";

export const metadata: Metadata = { title: "ตารางเผยแพร่ | Writer Studio | ARN SPACE", description: "วางแผน จัดการ และติดตามการเผยแพร่ผลงานใน Writer Studio" };

const publishedEpisodeHrefs: Record<string, string> = Object.fromEntries(initialSchedulePublications.flatMap(item => {
  if (item.access !== "public") return [];
  const story = scheduleProjects.find(project => project.id === item.project);
  const href = story && getPublicationReaderLinks(story.title, item.chapter).episodeHref;
  return href ? [[item.id, href]] : [];
}));

export default async function WriterSchedulePage({ searchParams }: PageProps<"/write/schedule">) {
  const view = readScheduleView(await searchParams);
  return <div className="ds-page-shell min-h-screen"><TopMenu sticky /><WriterSchedule initialView={view} key={scheduleViewQuery(view)} publishedEpisodeHrefs={publishedEpisodeHrefs} /><Footer /></div>;
}

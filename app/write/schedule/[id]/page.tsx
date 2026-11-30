import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PublishedScheduleDetail from "@/components/PublishedScheduleDetail";
import { getPublicationReaderLinks } from "@/data/writer-schedule-reader";
import { initialSchedulePublications, readScheduleView, scheduleEpisodeHref, scheduleProjects } from "@/data/writer-schedule";

function findPublication(id: string) {
  return initialSchedulePublications.find(item => item.id === id);
}

export async function generateMetadata({ params }: PageProps<"/write/schedule/[id]">): Promise<Metadata> {
  const publication = findPublication((await params).id);
  return { title: publication ? `ตอนที่ ${publication.chapter} · ${publication.title} | Writer Studio` : "รายละเอียดการเผยแพร่ | Writer Studio" };
}

export default async function PublishedSchedulePage({ params, searchParams }: PageProps<"/write/schedule/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const publication = findPublication(id);
  if (!publication) notFound();

  const project = scheduleProjects.find(item => item.id === publication.project);
  if (!project) notFound();

  const view = readScheduleView(query, "published");
  const { storyHref, episodeHref } = getPublicationReaderLinks(project.title, publication.chapter);
  if (publication.status === "published" && publication.access === "public" && episodeHref) {
    redirect(scheduleEpisodeHref(episodeHref, view));
  }

  return <PublishedScheduleDetail initial={publication} project={project} view={view} storyHref={storyHref} />;
}

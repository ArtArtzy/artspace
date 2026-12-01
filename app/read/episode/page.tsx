import { notFound, redirect } from "next/navigation";
import StoryReaderPage from "@/components/StoryReaderPage";
import ManagedNovelReader from "@/components/ManagedNovelReader";
import { getNovelDetails } from "@/data/novelDetails";
import { readScheduleReturnHref } from "@/data/writer-schedule";
import { rainCatalogBook, skyCatalogBook, writerProjectForReader } from "@/data/writer-projects";
import type { ReadModeId } from "@/components/ReadSubMenu";

const modes: ReadModeId[] = ["novel", "fanfic", "cartoon"];

export default async function EpisodePage({
  searchParams,
}: {
  searchParams: Promise<{
    title?: string | string[];
    episode?: string | string[];
    mode?: string | string[];
    returnTo?: string | string[];
    project?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const title = Array.isArray(query.title) ? query.title[0] : query.title;
  const rawEpisode = Array.isArray(query.episode)
    ? query.episode[0]
    : query.episode;
  const rawMode = Array.isArray(query.mode) ? query.mode[0] : query.mode;
  const episodeNumber = Number(rawEpisode);
  if (!title?.trim() || !Number.isSafeInteger(episodeNumber) || episodeNumber <= 0) notFound();

  const mode = modes.includes(rawMode as ReadModeId)
    ? (rawMode as ReadModeId)
    : undefined;
  const requestedProject = typeof query.project === "string" ? query.project : undefined;
  const studioBook = [skyCatalogBook, rainCatalogBook].find(({ projectId }) => projectId === requestedProject);
  const novel = getNovelDetails(studioBook?.title ?? title, mode);
  const projectId = novel.projectId ?? requestedProject;
  const scheduleBackHref = readScheduleReturnHref(query.returnTo);
  if (novel.projectId && mode !== novel.mode) {
    const params = new URLSearchParams({ title: novel.catalogTitle, mode: novel.mode, episode: String(episodeNumber), project: novel.projectId });
    if (scheduleBackHref) params.set("returnTo", scheduleBackHref);
    redirect(`/read/episode?${params}`);
  }
  if (projectId || writerProjectForReader(novel.catalogTitle, novel.mode)) {
    return <ManagedNovelReader novel={novel} projectId={projectId} requestedEpisode={episodeNumber} scheduleBackHref={scheduleBackHref} />;
  }
  const episode = novel.episodes.find((item) => item.number === episodeNumber);
  if (!episode || episode.locked) notFound();

  return <StoryReaderPage novel={novel} episode={episode} scheduleBackHref={scheduleBackHref} />;
}

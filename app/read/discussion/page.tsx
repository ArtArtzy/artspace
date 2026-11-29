import { notFound } from "next/navigation";
import { StoryDiscussionDetail } from "@/components/StoryDiscussions";
import { getNovelDetails } from "@/data/novelDetails";

export default async function StoryDiscussionPage({ searchParams }: PageProps<"/read/discussion">) {
  const { title, mode, post, fromEpisode } = await searchParams;
  if (typeof title !== "string" || !title.trim() || typeof post !== "string" || !post
    || (mode !== "novel" && mode !== "fanfic" && mode !== "cartoon")) notFound();

  const novel = getNovelDetails(title, mode);
  const episode = novel.episodes.find((item) => String(item.number) === fromEpisode && !item.locked);
  const storyPath = mode === "novel" ? "/read" : `/read/${mode}`;
  const backHref = episode
    ? `/read/episode?${new URLSearchParams({ title, mode, episode: String(episode.number) })}#episode-discussions`
    : `${storyPath}?${new URLSearchParams({ title })}#story-discussions`;

  return <StoryDiscussionDetail key={`${mode}:${title}:${post}`} novel={novel} postId={post} backHref={backHref} fromEpisode={Boolean(episode)} />;
}

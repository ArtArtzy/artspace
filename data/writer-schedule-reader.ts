import { findCatalogBook, getNovelDetails } from "@/data/novelDetails";
import { getCatalogBookMode } from "@/data/storyCovers";

export function getPublicationReaderLinks(projectTitle: string, chapter: number) {
  const book = findCatalogBook(projectTitle);
  if (!book) return {};

  const novel = getNovelDetails(book.title, getCatalogBookMode(book));
  const storyPath = novel.mode === "novel" ? "/read" : `/read/${novel.mode}`;
  const storyHref = `${storyPath}?${new URLSearchParams({ title: novel.catalogTitle })}`;
  const episode = novel.episodes.find(item => item.number === chapter && !item.locked);
  const episodeHref = episode && `/read/episode?${new URLSearchParams({
    title: novel.catalogTitle,
    mode: novel.mode,
    episode: String(episode.number),
  })}`;

  return { storyHref, episodeHref };
}

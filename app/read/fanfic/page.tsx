import { redirect } from "next/navigation";
import ReadModePage from "@/components/ReadModePage";
import NovelDetailPage from "@/components/NovelDetailPage";
import ManagedNovelReader from "@/components/ManagedNovelReader";
import { writerProjectForReader, writerProjectReaderHref } from "@/data/writer-projects";
import { getNovelDetails } from "@/data/novelDetails";
import { ReadSectionCollection } from "@/components/ReadDiscovery";
import { communityRoomHref } from "@/data/communityTags";

export default async function FanficPage({ searchParams }: PageProps<"/read/fanfic">) {
  const query = await searchParams;
  const title = Array.isArray(query.title) ? query.title[0] : query.title;
  const category = typeof query.category === "string" ? query.category : undefined;
  if (title?.trim()) {
    const novel = getNovelDetails(title, "fanfic");
    if (novel.projectId && novel.mode !== "fanfic") {
      redirect(writerProjectReaderHref({ id: novel.projectId, title: novel.catalogTitle, mode: novel.mode }));
    }
    const projectId = typeof query.project === "string" ? query.project : undefined;
    if (projectId || writerProjectForReader(novel.catalogTitle, novel.mode)) {
      return <ManagedNovelReader key={projectId ?? title} novel={novel} projectId={projectId} />;
    }
    return <NovelDetailPage key={title} novel={novel} />;
  }
  if (query.readSection === "featured-threads") redirect(communityRoomHref("fanfic"));
  if (typeof query.readSection === "string")
    return <ReadSectionCollection mode="fanfic" section={query.readSection} category={category} page={typeof query.page === "string" ? query.page : undefined} />;
  return <ReadModePage mode="fanfic" category={category} />;
}

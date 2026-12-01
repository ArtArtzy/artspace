import { redirect } from "next/navigation";
import ReadModePage from "@/components/ReadModePage";
import NovelDetailPage from "@/components/NovelDetailPage";
import ManagedNovelReader from "@/components/ManagedNovelReader";
import { skyCatalogBook, writerProjectForReader } from "@/data/writer-projects";
import { getNovelDetails } from "@/data/novelDetails";
import { ReadSectionCollection } from "@/components/ReadDiscovery";
import { communityRoomHref } from "@/data/communityTags";

export default async function CartoonPage({ searchParams }: PageProps<"/read/cartoon">) {
  const query = await searchParams;
  const title = Array.isArray(query.title) ? query.title[0] : query.title;
  const category = typeof query.category === "string" ? query.category : undefined;
  if (title?.trim()) {
    const requestedProject = typeof query.project === "string" ? query.project : undefined;
    const novel = getNovelDetails(requestedProject === skyCatalogBook.projectId ? skyCatalogBook.title : title, "cartoon");
    const projectId = novel.projectId ?? requestedProject;
    if (projectId || writerProjectForReader(novel.catalogTitle, novel.mode)) {
      return <ManagedNovelReader key={projectId ?? title} novel={novel} projectId={projectId} />;
    }
    return <NovelDetailPage key={title} novel={novel} />;
  }
  if (query.readSection === "featured-threads") redirect(communityRoomHref("cartoon"));
  if (typeof query.readSection === "string")
    return <ReadSectionCollection mode="cartoon" section={query.readSection} category={category} page={typeof query.page === "string" ? query.page : undefined} />;
  return <ReadModePage mode="cartoon" category={category} />;
}

import { redirect } from "next/navigation";
import ReadModePage from "@/components/ReadModePage";
import NovelDetailPage from "@/components/NovelDetailPage";
import ManagedNovelReader from "@/components/ManagedNovelReader";
import { rainCatalogBook, writerProjectForReader, writerProjectReaderHref } from "@/data/writer-projects";
import { getNovelDetails } from "@/data/novelDetails";
import { HomeBookCollection } from "@/components/BookDiscovery";
import { ReadSectionCollection } from "@/components/ReadDiscovery";
import { communityRoomHref } from "@/data/communityTags";
import BookshelfPage from "@/components/BookshelfPage";

export default async function ReadPage({ searchParams }: PageProps<"/read">) {
  const query = await searchParams;
  const title = Array.isArray(query.title) ? query.title[0] : query.title;
  const category = typeof query.category === "string" ? query.category : undefined;
  if (title?.trim()) {
    const requestedProject = typeof query.project === "string" ? query.project : undefined;
    const novel = getNovelDetails(requestedProject === rainCatalogBook.projectId ? rainCatalogBook.title : title, requestedProject ? "novel" : undefined);
    const projectId = novel.projectId ?? requestedProject;
    if (novel.projectId && novel.mode !== "novel") {
      redirect(writerProjectReaderHref({ id: novel.projectId, title: novel.catalogTitle, mode: novel.mode }));
    }
    if (projectId || writerProjectForReader(novel.catalogTitle, novel.mode)) {
      return <ManagedNovelReader key={projectId ?? title} novel={novel} projectId={projectId} />;
    }
    return <NovelDetailPage key={title} novel={novel} />;
  }
  if (query.bookshelf === "all") return <BookshelfPage />;
  if (typeof query.homeSection === "string") {
    const page = typeof query.page === "string" && /^[1-9]\d*$/.test(query.page) ? Number(query.page) : 1;
    return <HomeBookCollection section={query.homeSection} page={Number.isSafeInteger(page) ? page : 1} />;
  }
  if (query.readSection === "featured-threads") redirect(communityRoomHref("novel"));
  if (typeof query.readSection === "string")
    return <ReadSectionCollection mode="novel" section={query.readSection} category={category} page={typeof query.page === "string" ? query.page : undefined} />;
  return <ReadModePage mode="novel" category={category} />;
}

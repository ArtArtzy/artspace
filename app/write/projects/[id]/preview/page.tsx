import type { Metadata } from "next";
import ManagedNovelReader from "@/components/ManagedNovelReader";
import { getNovelDetails } from "@/data/novelDetails";
import { previewWriterStoryDetails, writerProjectHref } from "@/data/writer-projects";

export const metadata: Metadata = {
  title: "ตัวอย่างหน้าผู้อ่าน | Writer Studio | ARN SPACE",
  robots: { index: false, follow: false },
};

export default async function ReaderPreviewPage({ params, searchParams }: PageProps<"/write/projects/[id]/preview">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const sample = previewWriterStoryDetails.get(id);
  const title = typeof query.title === "string" ? query.title.trim() || sample?.title : sample?.title;
  const mode = sample?.mode ?? (query.mode === "fanfic" || query.mode === "cartoon" ? query.mode : "novel");
  const episode = typeof query.episode === "string" ? Number(query.episode) : undefined;
  const requestedEpisode = episode && Number.isSafeInteger(episode) && episode > 0 ? episode : undefined;
  const projectHref = writerProjectHref(id);
  const previewHref = `${projectHref}/preview?${new URLSearchParams({ title: title ?? "", mode })}`;

  return <ManagedNovelReader novel={getNovelDetails(title ?? "", mode)} projectId={id} requestedEpisode={requestedEpisode} previewHref={previewHref} />;
}

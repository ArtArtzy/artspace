import type { Metadata } from "next";
import WriterNewStory from "@/components/WriterNewStory";
import DesktopOnlyNotice from "@/components/DesktopOnlyNotice";

export const metadata: Metadata = { title: "สร้างเรื่องใหม่ | ARN SPACE" };

export default async function NewStoryPage({ searchParams }: PageProps<"/write/new">) {
  const { draft } = await searchParams;
  const draftId = typeof draft === "string" ? draft : undefined;
  return <><WriterNewStory key={draftId} draftId={draftId} />{!draftId && <DesktopOnlyNotice />}</>;
}

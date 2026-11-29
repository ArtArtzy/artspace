import type { Metadata } from "next";
import WriterProjectDetail from "@/components/WriterProjectDetail";

export const metadata: Metadata = { title: "จัดการเรื่อง | Writer Studio | ARN SPACE" };

export default async function WriterProjectPage({ params }: PageProps<"/write/projects/[id]">) {
  const { id } = await params;
  return <WriterProjectDetail key={id} id={id} />;
}

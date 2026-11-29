import type { Metadata } from "next";
import ReaderProfile from "@/components/ReaderProfile";
import { getWriterDirectory } from "@/data/writerPortfolio";

export const metadata: Metadata = { title: "โปรไฟล์ของฉัน | ARN SPACE" };

export default function ProfilePage() {
  const writerDirectory = getWriterDirectory().map(({ name, image, href }) => ({ name, image, href }));
  return <ReaderProfile writerDirectory={writerDirectory} />;
}

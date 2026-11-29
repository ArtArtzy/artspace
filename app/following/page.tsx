import type { Metadata } from "next";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import FollowingWriters from "@/components/FollowingWriters";
import { getWriterDirectory } from "@/data/writerPortfolio";

const title = "กำลังติดตาม";

export const metadata: Metadata = { title: `${title} | ARN SPACE` };

export default function FollowingPage() {
  return (
    <div className="ds-page-shell flex min-h-screen flex-col" data-home-page>
      <CompactPageHeader backHref="/" backLabel="กลับหน้าหลัก" brandHref="/" context="โปรไฟล์ของฉัน" title={title} />
      <main aria-labelledby="following-title" className="mx-auto w-full max-w-[1400px] flex-1 space-y-ds-4 px-ds-4 py-ds-8 md:px-ds-6">
        <div>
          <h1 className="text-ds-h2 md:text-ds-h1" id="following-title">{title}</h1>
          <p className="mt-ds-1 text-ds-body-sm text-arn-muted">นักเขียนและนามปากกาที่คุณติดตาม</p>
        </div>
        <FollowingWriters directory={getWriterDirectory()} />
      </main>
      <Footer responsive />
    </div>
  );
}

import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import WriterDirectory from "./WriterDirectory";

const title = "นักเขียนแนะนำ";

export default function WritersPage() {
  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref="/#writers" backLabel="กลับหน้าหลัก" brandHref="/" context="หน้ารวมนักเขียน" title={title} sticky />
      <main className="mx-auto max-w-[1400px] px-ds-4 py-ds-8 md:px-ds-6" aria-labelledby="writers-title">
        <h1 className="mb-ds-6 scroll-mt-24 text-ds-h2 md:text-ds-h1" id="writers-title">{title}</h1>
        <WriterDirectory />
      </main>
      <Footer responsive />
    </div>
  );
}

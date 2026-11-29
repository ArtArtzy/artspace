import Link from "next/link";
import DocumentContent, { type DocumentSection } from "@/components/DocumentContent";
import DocumentHeader from "@/components/DocumentHeader";
import styles from "./LegalDocument.module.css";

export type LegalSection = DocumentSection;

type LegalDocumentProps = {
  title: string;
  description: string;
  sections: LegalSection[];
  source: "arnspace" | "arnbook";
  home: string;
};

export default function LegalDocument({ title, description, sections, source, home }: LegalDocumentProps) {
  const registerHref = `/register?from=${source}&returnTo=${encodeURIComponent(home)}`;

  return (
    <div className={`legal-page min-h-svh bg-arn-canvas text-arn-text ${styles.page}`}>
      <DocumentHeader home={home} />

      <DocumentContent
        title={title}
        description={description}
        brand="ARN Book & ARN Space"
        sections={sections}
        metadata={<p className="mt-ds-4 text-ds-meta leading-relaxed text-arn-subtle">ปรับปรุงล่าสุด <time dateTime="2026-11-17">17 พฤศจิกายน 2569</time></p>}
        notice={
          <div className="mb-ds-6 rounded-ds-md border border-arn-border bg-arn-raised p-ds-4 text-ds-body-sm leading-relaxed text-arn-muted">
            <p className="mb-ds-1 font-medium text-arn-text">เอกสารตัวอย่างสำหรับเว็บไซต์ต้นแบบ</p>
            <p>เนื้อหาในหน้านี้เป็นข้อมูลสมมุติเพื่อสาธิตการแสดงผลของ ARN</p>
          </div>
        }
        actions={<Link href={registerHref} className="ds-button-primary inline-flex min-h-12 items-center justify-center px-ds-6 text-ds-body font-medium">กลับไปสมัครสมาชิก</Link>}
      />
      <footer className="mx-auto max-w-6xl px-ds-4 pb-ds-8 pt-ds-4 text-center text-ds-meta leading-relaxed text-arn-subtle">ARN · บัญชีเดียว ทุกเรื่องราว</footer>
    </div>
  );
}

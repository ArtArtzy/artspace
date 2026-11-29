import type { ReactNode } from "react";
import Link from "next/link";
import DocumentContent, { type DocumentSection } from "@/components/DocumentContent";
import DocumentHeader from "@/components/DocumentHeader";
import Footer from "@/components/Footer";

export function InformationLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="ds-button-secondary min-h-11 max-w-full px-ds-4 text-center" href={href}>
      {children}
    </Link>
  );
}

export default function InformationPage({
  title,
  description,
  sections,
  actions,
}: {
  title: string;
  description: string;
  sections: readonly DocumentSection[];
  actions?: ReactNode;
}) {
  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <DocumentHeader />
      <div className="flex-1">
        <DocumentContent
          title={title}
          description={description}
          brand="ARN SPACE"
          sections={sections}
          actions={actions && <div className="flex flex-wrap gap-ds-3">{actions}</div>}
        />
      </div>
      <Footer responsive />
    </div>
  );
}

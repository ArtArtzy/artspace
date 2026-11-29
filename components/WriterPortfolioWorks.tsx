"use client";

import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BookCard from "@/components/BookCard";
import type { WriterPortfolioWork } from "@/data/writerPortfolio";

type WriterPortfolioWorksProps = {
  penNames: { name: string; slug: string }[];
  selectedPen?: string;
  works: WriterPortfolioWork[];
  accountPath: string;
};

export default function WriterPortfolioWorks({ penNames, selectedPen, works, accountPath }: WriterPortfolioWorksProps) {
  const router = useRouter();
  const [visibleCount, setVisibleCount] = useState(12);

  return (
    <section aria-labelledby="writer-works-title" className="ds-card min-w-0 scroll-mt-6 space-y-ds-3 p-ds-4" id="writer-works">
      <div className="flex flex-wrap items-end justify-between gap-ds-3">
        <div>
          <h2 className="flex items-center gap-ds-2 text-ds-h3" id="writer-works-title"><FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faBookOpen} /> เรื่องที่เขียน</h2>
          <p aria-live="polite" className="mt-ds-1 text-ds-body-sm text-arn-muted">{works.length} เรื่อง</p>
        </div>
        {penNames.length > 1 && (
          <select
            aria-label="นามปากกา"
            className="ds-input min-h-11 px-ds-3 text-ds-body-sm"
            onChange={event => {
              const pen = event.target.value;
              const query = pen ? `?pen=${encodeURIComponent(pen)}` : "";
              router.replace(`${accountPath}${query}#writer-works`, { scroll: false });
            }}
            value={selectedPen ?? ""}
          >
            <option value="">ทุกนามปากกา</option>
            {penNames.map(pen => <option key={pen.slug} value={pen.slug}>{pen.name}</option>)}
          </select>
        )}
      </div>
      {works.length ? (
        <ul className="grid grid-cols-2 gap-ds-3 md:grid-cols-4">
          {works.slice(0, visibleCount).map(({ book, mode: bookMode, title, penSlug }) => {
            const path = bookMode === "novel" ? "/read" : `/read/${bookMode}`;
            return (
              <li className="min-w-0" key={`${bookMode}:${penSlug}:${title}`}>
                <BookCard book={book} coverSizes="(min-width: 1400px) 200px, (min-width: 1280px) 15vw, (min-width: 768px) 24vw, 48vw" displayTitle={title} href={`${path}?title=${encodeURIComponent(book.title)}`} mode={bookMode} />
              </li>
            );
          })}
        </ul>
      ) : <p className="ds-card px-ds-4 py-ds-5 text-ds-body-sm text-arn-muted">{selectedPen ? "ยังไม่มีผลงานที่แสดงในนามปากกานี้" : "ยังไม่มีผลงานที่แสดงในโปรไฟล์นี้"}</p>}
      {visibleCount < works.length && (
        <button className="ds-button-secondary min-h-11 px-ds-4" onClick={() => setVisibleCount(count => count + 12)} type="button">ดูเรื่องเพิ่มเติม</button>
      )}
    </section>
  );
}

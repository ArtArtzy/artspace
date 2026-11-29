import Link from "next/link";
import { Fragment, useSyncExternalStore, type ReactNode } from "react";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import styles from "@/app/GuestHome.module.css";

const mobilePageSize = 20;
const rowsPerPage = 5;
const titleId = "home-collection-title";
const collectionBookGridClass = "ds-book-grid mt-ds-6 grid grid-cols-2 gap-ds-3 md:grid-cols-4 md:max-xl:landscape:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8";

// Match the grid's column counts, checking the widest breakpoints first.
const collectionLayouts = [
  { query: "(min-width: 1536px)", columns: 8, coverSize: "170px" },
  { query: "(min-width: 1280px)", columns: 7, coverSize: "min(14vw, 190px)" },
  { query: "(min-width: 768px) and (orientation: landscape)", columns: 5, coverSize: "20vw" },
  { query: "(min-width: 768px)", columns: 4, coverSize: "25vw" },
];

export const collectionCoverSizes = [...collectionLayouts.map(({ query, coverSize }) => `${query} ${coverSize}`), "50vw"].join(", ");

function subscribeToLayout(onChange: () => void) {
  const queries = collectionLayouts.map(({ query }) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getPageSize() {
  const layout = collectionLayouts.find(({ query }) => window.matchMedia(query).matches);
  return layout ? layout.columns * rowsPerPage : mobilePageSize;
}

function CollectionPagination({ href, page, pageCount }: { href: (page: number) => string; page: number; pageCount: number }) {
  const pageNumbers = Array.from(new Set([1, page - 1, page, page + 1, pageCount]))
    .filter((number) => number >= 1 && number <= pageCount)
    .sort((a, b) => a - b);
  const linkClass = "ds-button-secondary inline-flex min-h-11 min-w-11 items-center justify-center px-ds-2 text-ds-body-sm";
  const pageHref = (number: number) => `${href(number)}#${titleId}`;

  return (
    <nav aria-label="เลือกหน้ารายการเรื่อง" className="mt-ds-8 flex flex-wrap items-center justify-center gap-ds-2">
      {page > 1 && <Link aria-label="หน้าก่อนหน้า" className={linkClass} href={pageHref(page - 1)}>←</Link>}
      {pageNumbers.map((number, index) => (
        <Fragment key={number}>
          {index > 0 && number - pageNumbers[index - 1] > 1 && <span aria-hidden="true" className="text-arn-muted">…</span>}
          {number === page ? (
            <span aria-current="page" aria-label={`หน้า ${number}`} className="inline-grid min-h-11 min-w-11 place-items-center rounded-ds-md border border-arn-border-strong bg-arn-raised px-ds-2 text-ds-body-sm font-semibold text-arn-accent">{number}</span>
          ) : (
            <Link aria-label={`หน้า ${number}`} className={linkClass} href={pageHref(number)}>{number}</Link>
          )}
        </Fragment>
      ))}
      {page < pageCount && <Link aria-label="หน้าถัดไป" className={linkClass} href={pageHref(page + 1)}>→</Link>}
    </nav>
  );
}

type CollectionPageProps<Item> = {
  backHref: string;
  backLabel: string;
  href: (page: number) => string;
  isLoggedIn: boolean | null;
  items?: Item[];
  emptyMessage?: string;
  membersOnly?: boolean;
  page?: number;
  renderItems: (items: Item[], offset: number) => ReactNode;
  title: string;
};

export default function CollectionPage<Item>({ backHref, backLabel, href, isLoggedIn, items, emptyMessage = "ยังไม่มีเรื่องในหมวดนี้", membersOnly, page = 1, renderItems, title }: CollectionPageProps<Item>) {
  const pageSize = useSyncExternalStore(subscribeToLayout, getPageSize, () => mobilePageSize);
  const count = items?.length ?? 0;
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const offset = (currentPage - 1) * pageSize;
  const showItems = items && (!membersOnly || isLoggedIn === true);
  const loginPage = items ? currentPage : page;

  return (
    <div data-home-page className={`ds-page-shell min-h-screen ${isLoggedIn ? styles.memberPage : styles.page}`}>
      <CompactPageHeader backHref={backHref} backLabel={backLabel} brandHref="/" context="หน้ารวมเรื่อง" title={title} sticky />
      <main className="mx-auto max-w-[1400px] px-ds-4 py-ds-8 md:px-ds-6" aria-labelledby={titleId}>
        <h1 className="scroll-mt-24 text-ds-h2 md:text-ds-h1" id={titleId}>{title}</h1>
        {showItems && count === 0 ? (
          <p className="ds-card mt-ds-6 p-ds-4 text-ds-body-sm text-arn-muted">{emptyMessage}</p>
        ) : showItems ? (
          <>
            <p className="mt-ds-2 text-ds-body-sm text-arn-muted">แสดง {offset + 1}–{Math.min(offset + pageSize, count)} จาก {count} เรื่อง</p>
            <div className={collectionBookGridClass}>{renderItems(items.slice(offset, offset + pageSize), offset)}</div>
            {pageCount > 1 && <CollectionPagination href={href} page={currentPage} pageCount={pageCount} />}
          </>
        ) : membersOnly && isLoggedIn === false ? (
          <Link className="ds-button-primary mt-ds-4 inline-flex min-h-11 items-center px-ds-4" href={`/login?returnTo=${encodeURIComponent(href(loginPage))}`}>เข้าสู่ระบบเพื่อดูรายการ</Link>
        ) : membersOnly ? (
          <p role="status" className="mt-ds-4 text-ds-body-sm text-arn-muted">กำลังโหลดรายการ</p>
        ) : null}
      </main>
      <Footer responsive />
    </div>
  );
}

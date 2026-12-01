"use client";

import { faBookOpen, faEllipsis, faLock, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCompletedBadge } from "@/components/BookCardInfo";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import useHomeAuth from "@/components/useHomeAuth";
import { bookshelfEntryKey, bookshelfHref, readBookshelf, setBookshelfSaved, subscribeBookshelf, type BookshelfEntry } from "@/data/bookshelf";
import { bookshelfSamples, finishedHistorySamples } from "@/data/bookshelf-samples";
import { findCatalogBook, getCatalogBookOrFallback, getCatalogDisplayTitle } from "@/data/novelDetails";
import { isAgeRestrictedGenre } from "@/data/reader-preferences";
import { getSampleReadingHistory, readingHistoryLimit, readStoredHistory, subscribeReadingHistory } from "@/data/readingHistory";
import { resolveStoryStatus } from "@/data/storyStatus";

const title = "ชั้นหนังสือของฉัน";
const tabs = [
  { id: "shelf", label: "ชั้นหนังสือ" },
  { id: "continue", label: "อ่านต่อ" },
  { id: "recent", label: "เพิ่งเปิด" },
  { id: "finished", label: "อ่านจบแล้ว" },
] as const;
const filters = [
  { id: "all", label: "ทั้งหมด" },
  { id: "novel", label: "นิยาย" },
  { id: "fanfic", label: "แฟนฟิค" },
  { id: "cartoon", label: "การ์ตูน" },
] as const;

const sampleProgress = [...bookshelfSamples, ...finishedHistorySamples].flatMap(({ title, mode, episode }) => {
  const book = findCatalogBook(title, mode);
  return book && episode ? [{ title: book.title, mode, episode }] : [];
});
const sampleEpisodes = new Map(sampleProgress.map(entry => [bookshelfEntryKey(entry), entry.episode]));
const sampleHistory = [
  ...sampleProgress,
  ...getSampleReadingHistory(),
  ...getSampleReadingHistory("novel"),
  ...getSampleReadingHistory("fanfic"),
  ...getSampleReadingHistory("cartoon"),
].flatMap(({ title, mode }) => {
  const book = findCatalogBook(title, mode);
  return book && !isAgeRestrictedGenre(book.category) ? [{ title: book.title, mode }] : [];
});

export default function BookshelfPage() {
  const loggedIn = useHomeAuth();
  const [entries, setEntries] = useState<BookshelfEntry[]>();
  const [history, setHistory] = useState<ReturnType<typeof readStoredHistory>>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("shelf");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    if (!loggedIn) return;
    const syncShelf = () => setEntries(readBookshelf().reverse());
    const syncHistory = () => setHistory(readStoredHistory());
    syncShelf();
    syncHistory();
    const unsubscribeShelf = subscribeBookshelf(syncShelf);
    const unsubscribeHistory = subscribeReadingHistory(syncHistory);
    return () => {
      unsubscribeShelf();
      unsubscribeHistory();
    };
  }, [loggedIn]);

  const savedKeys = new Set(entries?.map(bookshelfEntryKey));
  const opened = new Map<string, BookshelfEntry & { episode?: number }>(history.map(entry => [bookshelfEntryKey(entry), entry]));
  for (const entry of sampleHistory) {
    const key = bookshelfEntryKey(entry);
    if (!opened.has(key)) opened.set(key, entry);
  }
  const search = query.trim().toLocaleLowerCase("th");
  const readingEntries = Array.from(opened.values());
  const source = tab === "shelf" ? (entries ?? [])
    : tab === "recent" ? readingEntries.slice(0, readingHistoryLimit)
    : readingEntries;
  const visibleEntries = source.flatMap(entry => {
    if (filter !== "all" && entry.mode !== filter) return [];
    const key = bookshelfEntryKey(entry);
    const book = getCatalogBookOrFallback(entry.title, entry.mode);
    const locked = isAgeRestrictedGenre(book.category);
    const displayTitle = locked ? "เรื่องสำหรับผู้ใหญ่อายุ 18 ปีขึ้นไป" : getCatalogDisplayTitle(book, entry.mode);
    if (search && !displayTitle.toLocaleLowerCase("th").includes(search)
      && (locked || !book.author.toLocaleLowerCase("th").includes(search))) return [];

    const total = Math.max(1, Number.parseInt(book.episodes, 10) || 1);
    const episode = Math.min(total, opened.get(key)?.episode ?? sampleEpisodes.get(key) ?? 0);
    const finished = episode === total && resolveStoryStatus(book) === "completed";
    if (tab === "continue" && (!episode || finished)) return [];
    if (tab === "finished" && !finished) return [];
    return [{ entry, key, book, displayTitle, locked, total, episode, finished }];
  });
  if (sort === "title") visibleEntries.sort((first, second) => first.displayTitle.localeCompare(second.displayTitle, "th"));

  return (
    <div className="ds-page-shell flex min-h-screen flex-col" data-home-page>
      <CompactPageHeader backHref="/" backLabel="กลับหน้าหลัก" brandHref="/" context="โปรไฟล์ของฉัน" title={title} />
      <main aria-labelledby="bookshelf-page-title" className="mx-auto w-full max-w-[1400px] flex-1 space-y-ds-6 px-ds-4 py-ds-8 md:px-ds-6">
        <div className="flex items-start gap-ds-3">
          <FontAwesomeIcon aria-hidden="true" className="mt-ds-1 h-7 w-7 shrink-0 text-arn-accent md:h-9 md:w-9" icon={faBookOpen} />
          <div>
            <h1 className="text-ds-h2 md:text-ds-h1" id="bookshelf-page-title">{title}</h1>
            <p className="mt-ds-1 text-ds-body-sm text-arn-muted">พื้นที่สำหรับเรื่องราวที่คุณชื่นชอบ</p>
          </div>
        </div>
        {loggedIn === false ? (
          <section className="ds-card space-y-ds-3 bg-arn-raised p-ds-6">
            <p className="text-ds-body text-arn-muted">เข้าสู่ระบบเพื่อดูชั้นหนังสือของคุณ</p>
            <Link className="ds-button-primary min-h-11 px-ds-4 text-ds-body-sm" href={`/login?returnTo=${encodeURIComponent(bookshelfHref)}`}>เข้าสู่ระบบ</Link>
          </section>
        ) : loggedIn === null || !entries ? (
          <p className="text-ds-body-sm text-arn-muted" role="status">กำลังโหลดชั้นหนังสือ</p>
        ) : (
          <section aria-label="รายการหนังสือ" className="space-y-ds-4">
            <div aria-label="มุมมองชั้นหนังสือ" className="flex flex-wrap gap-x-ds-4 border-b border-arn-border-strong" role="group">
              {tabs.map(({ id, label }) => (
                <button aria-pressed={tab === id} className={`ds-focus min-h-11 border-b-2 px-ds-2 text-ds-body font-medium ${tab === id ? "border-arn-accent text-arn-accent" : "border-transparent text-arn-muted hover:text-arn-text"}`} key={id} onClick={() => setTab(id)} type="button">
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-ds-3">
              <div aria-label="ประเภทหนังสือ" className="flex flex-wrap gap-ds-2" role="group">
                {filters.map(({ id, label }) => (
                  <button
                    aria-pressed={filter === id}
                    className={`ds-chip min-h-9 px-ds-3 text-ds-body-sm ${filter === id ? "border-arn-accent bg-arn-accent font-semibold text-arn-accent-ink" : "hover:border-arn-border-strong hover:text-arn-text"}`}
                    key={id}
                    onClick={() => setFilter(id)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex w-full flex-wrap gap-ds-2 sm:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-64">
                  <FontAwesomeIcon aria-hidden="true" className="pointer-events-none absolute left-ds-3 top-1/2 h-4 w-4 -translate-y-1/2 text-arn-muted" icon={faMagnifyingGlass} />
                  <input aria-label="ค้นหาชื่อเรื่องหรือชื่อผู้เขียน" className="ds-input min-h-11 w-full pl-ds-8 pr-ds-2 text-ds-body-sm" onChange={event => setQuery(event.target.value)} placeholder="ค้นหาชื่อเรื่องหรือชื่อผู้เขียน..." type="search" value={query} />
                </div>
                <select aria-label="เรียงลำดับหนังสือ" className="ds-input min-h-11 px-ds-2 text-ds-body-sm" onChange={event => setSort(event.target.value)} value={sort}>
                  <option value="recent">ล่าสุด</option>
                  <option value="title">ตามชื่อเรื่อง</option>
                </select>
              </div>
            </div>
            <p aria-live="polite" className="text-ds-body-sm text-arn-muted">{visibleEntries.length} เรื่อง</p>
            {saveFailed && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">อัปเดตชั้นหนังสือไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
            {visibleEntries.length ? (
              <ul className="grid grid-cols-2 gap-x-ds-4 gap-y-ds-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {visibleEntries.map(({ entry, key, book, displayTitle, locked, total, episode, finished }) => {
                  const path = entry.mode === "novel" ? "/read" : `/read/${entry.mode}`;
                  const storyTitle = encodeURIComponent(entry.title);
                  const href = tab === "continue"
                    ? `/read/episode?title=${storyTitle}&episode=${episode}&mode=${entry.mode}`
                    : `${path}?title=${storyTitle}`;
                  const saved = savedKeys.has(key);
                  return (
                    <li className="min-w-0 space-y-ds-2" key={key}>
                      {locked ? (
                        <div className="ds-card flex aspect-[2/3] flex-col items-center justify-center gap-ds-2 p-ds-3 text-center text-ds-body-sm text-arn-muted">
                          <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 text-arn-accent" icon={faLock} />
                          {displayTitle}
                        </div>
                      ) : (
                        <Link aria-label={`${tab === "continue" ? "อ่านต่อ" : "เปิดเรื่อง"} ${displayTitle}`} className="ds-focus relative block aspect-[2/3] overflow-hidden rounded-ds-md border border-arn-border bg-arn-raised hover:border-arn-accent" href={href}>
                          <Image alt="" className="object-contain" fill sizes="(min-width: 1400px) 215px, (min-width: 1280px) 17vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" src={book.image} />
                          <BookCompletedBadge book={book} />
                        </Link>
                      )}
                      <div className="flex items-start justify-between gap-ds-1">
                        <div className="min-w-0 flex-1">
                          <h2 className="truncate text-ds-body font-medium" title={displayTitle}>{displayTitle}</h2>
                          {!locked && <p className="truncate text-ds-body-sm text-arn-muted">{book.author}</p>}
                        </div>
                        {(saved || !locked) && (
                          <details className="relative shrink-0">
                            <summary aria-label={`จัดการ ${displayTitle}`} className="ds-focus grid h-9 w-9 cursor-pointer list-none place-items-center rounded-ds-md text-arn-accent-soft hover:bg-arn-raised [&::-webkit-details-marker]:hidden">
                              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faEllipsis} />
                            </summary>
                            <div className="ds-card absolute right-0 z-40 w-max max-w-[calc(100vw-2rem)] bg-arn-raised p-ds-1">
                              <button
                                className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm"
                                onClick={event => {
                                  const details = event.currentTarget.closest("details");
                                  const success = setBookshelfSaved(entry, !saved);
                                  setSaveFailed(!success);
                                  if (success && details) details.open = false;
                                }}
                                type="button"
                              >
                                {saved ? "นำออกจากชั้นหนังสือ" : "เพิ่มเข้าชั้นหนังสือ"}
                              </button>
                            </div>
                          </details>
                        )}
                      </div>
                      {!locked && (
                        <div className="space-y-ds-1">
                          <progress aria-label={`ความคืบหน้า ${displayTitle}`} className="block h-1.5 w-full appearance-none rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-arn-accent [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-arn-raised [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-arn-accent" max={total} value={episode} />
                          <p className="text-ds-meta text-arn-muted">{finished ? "อ่านครบทุกตอนแล้ว" : episode ? `อ่านถึงตอนที่ ${episode} / ${total}` : "ยังไม่ได้เริ่มอ่าน"}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <section className="ds-card flex flex-col items-center gap-ds-3 bg-arn-raised px-ds-4 py-ds-10 text-center">
                <FontAwesomeIcon aria-hidden="true" className="h-7 w-7 text-arn-accent" icon={faBookOpen} />
                <h2 className="text-ds-h3">{search ? "ไม่พบเรื่องที่ตรงกับคำค้น" : "ยังไม่มีเรื่องในรายการนี้"}</h2>
                {tab === "shelf" && entries.length === 0 && <Link className="ds-button-secondary min-h-11 px-ds-4 text-ds-body-sm" href="/read">สำรวจเรื่องอ่าน</Link>}
              </section>
            )}
          </section>
        )}
      </main>
      <Footer responsive />
    </div>
  );
}

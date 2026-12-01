"use client";

import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useEffect, useState } from "react";
import { categoryBooks, formatCatalogFanficTitle, type CategoryBook } from "@/data/categoryBooks";
import type { ReadModeId } from "@/components/ReadSubMenu";
import BookCard from "@/components/BookCard";
import CategoryFilter, { GenreIcon, selectableGenreLabels } from "@/components/CategoryFilter";
import CollectionPage, { collectionCoverSizes } from "@/components/CollectionPage";
import { groupCommunityRoomThreads } from "@/components/CommunityFeed";
import SimpleTitleIcon, { type SimpleTitleIconName } from "@/components/SimpleTitleIcon";
import useCommunityRoomThreads from "@/components/useCommunityRoomThreads";
import { communityRooms } from "@/data/communityRooms";
import { communityRoomHref } from "@/data/communityTags";
import useHomeAuth from "@/components/useHomeAuth";
import useReadingHistory from "@/components/useReadingHistory";
import { findCatalogBook, getCatalogBooksByMode, getCatalogBookTitle, isAdditionalCatalogBook } from "@/data/novelDetails";
import { selectSwipeBooks } from "@/data/storyCovers";
import { metricValue } from "@/data/storyMetrics";
import { isAgeRestrictedGenre } from "@/data/reader-preferences";
import { isWriterFollowed, subscribeWriterFollows } from "@/data/writer-follows";
import { readPausedWriterProjectIds, subscribeWriterDrafts } from "@/data/writer-drafts";
import { writerProjectForReader } from "@/data/writer-projects";
import homeStyles from "@/app/GuestHome.module.css";

const modeLabels: Record<ReadModeId, string> = {
  novel: "นิยาย",
  fanfic: "แฟนฟิค",
  cartoon: "การ์ตูน",
};

const modePaths: Record<ReadModeId, string> = {
  novel: "/read",
  fanfic: "/read/fanfic",
  cartoon: "/read/cartoon",
};

const headingIconColors: Record<ReadModeId, string> = {
  novel: "text-section-novel",
  fanfic: "text-section-fanfic",
  cartoon: "text-section-cartoon",
};

const sectionTitles = {
  continue: "อ่านต่อ",
  trending: "กำลังมาแรง",
  "staff-picks": "ทีมงานคัดสรร",
  followed: "ผลงานจากนักเขียนที่ติดตาม",
};

type ReadSectionId = keyof typeof sectionTitles | "genre";

function readCollectionHref(mode: ReadModeId, section: string, category?: string, page = 1) {
  const query = new URLSearchParams({ readSection: section });
  if (category) query.set("category", category);
  if (page > 1) query.set("page", String(page));
  return `${modePaths[mode]}?${query}`;
}

const staffPicks: Record<ReadModeId, string[]> = {
  novel: [
    "วันสีเลมอน", "ฝากกาแฟไว้ให้พรุ่งนี้", "The Clockwork Garden", "Lemon Days", "มังกรแห่งเกาะลอยฟ้า", "The Starless Archive", "แสงระหว่างบรรทัด", "Blood Moon",
    "จันทร์เหนือวังหลวง", "พันธนาการทิวลิป", "คดีเงาในคฤหาสน์หมอก", "สวนดอกไม้ของเรา", "น้ำตกคริสตัล", "ชีวิตที่สองของนักปรุงยา",
  ],
  fanfic: [
    "แฟนฟิควาย: ข้อความหลังไฟเวที (BTS)", "Not Just Friends (BTS)", "Love in Parallel (Harry Potter)", "แฟนฟิคโรแมนติก: ตั๋วเที่ยวเดียว", "Our Classroom (SEVENTEEN)", "Kissed by the Stars (TWICE)",
    "The Villain's Side (Harry Potter)", "แฟนฟิคยูริ: แสงอาทิตย์ของฉัน (Genshin Impact)",
    "แฟนฟิคแอ๊กชั่น: นักสืบสายลุย (Marvel)", "แฟนฟิคไซไฟ: บันทึกจากยานไร้นาม (Star Wars)",
    "แฟนฟิคสยองขวัญ: คำสาปจากเทปเก่า (The Conjuring)", "แฟนฟิควาย: จังหวะหัวใจข้างเวที (BTS)",
    "แฟนฟิคคอมเมดี้: ชมรมคนแพ้เกม (SEVENTEEN)", "แฟนฟิคลึกลับ: ทางออกที่ไม่มีในแผนที่ (Sherlock Holmes)",
  ],
  cartoon: [
    "Sky of Tomorrow", "การ์ตูนยูริ: แชทจากร้านดอกไม้", "การ์ตูนแฟนตาซี: มังกรเหนือเมฆา", "การ์ตูนไซไฟ: นครโฮโลแกรม",
    "การ์ตูนคอมเมดี้: ปาร์ตี้พันสายรุ้ง", "การ์ตูนลึกลับ: หอนาฬิกาคืนฝน", "การ์ตูนเกิดใหม่: ปราสาทบนฟ้า",
    "การ์ตูนอนิเมะ: เจ้าของร้านเวทมนตร์มือใหม่", "การ์ตูนแฟชั่นและไลฟ์สไตล์: สไตลิสต์คนใหม่ในเมืองเก่า",
    "การ์ตูนวาย: เจ้าของร้านแผ่นเสียง", "การ์ตูนเกมและโลกเสมือน: ก่อนโลกจะถูกรีเซ็ต",
    "การ์ตูนอนิเมะ: รถไฟเที่ยวสุดท้ายสู่ทะเลดาว", "การ์ตูนวาย: จดหมายจากเรือนกระจก", "การ์ตูนวาย: ทางกลับบ้านใต้ฝนดาว",
  ],
};

type ReadBook = CategoryBook & { linkTitle?: string; resumeEpisode?: number };

const readPreviewCoverSizes = "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1399px) 15vw, 200px";

function ReadBookCard({ book, mode, rank, coverSizes = readPreviewCoverSizes }: { book: ReadBook; mode: ReadModeId; rank?: number; coverSizes?: string }) {
  const title = displayBookTitle(book.title, book.category, mode);
  const storyTitle = encodeURIComponent(book.linkTitle ?? book.title);
  const episode = book.resumeEpisode;
  return (
    <BookCard
      ariaLabel={rank ? `อันดับ ${rank} เปิดเรื่อง ${title}` : episode ? `อ่าน ${title} ต่อ ตอนที่ ${episode}` : undefined}
      book={book}
      coverSizes={coverSizes}
      displayTitle={title}
      href={episode ? `/read/episode?title=${storyTitle}&episode=${episode}&mode=${mode}` : `${modePaths[mode]}?title=${storyTitle}`}
      mode={mode}
      rank={rank}
    />
  );
}

function SectionHeading({ id, title, icon, mode, href }: { id: string; title: string; icon: SimpleTitleIconName | "genre"; mode: ReadModeId; href?: string }) {
  return (
    <div className="mb-ds-3 flex min-h-8 items-center justify-between gap-ds-3">
      <h2 className="flex min-w-0 scroll-mt-24 items-center gap-ds-2 text-ds-h2" id={id}>
        {icon === "genre" ? <GenreIcon green iconClassName="h-6 w-6" label={title} /> : <SimpleTitleIcon className="h-6 w-6 shrink-0" colorClassName={headingIconColors[mode]} name={icon} />}
        <span>{title}</span>
      </h2>
      {href && (
        <Link className="inline-flex min-h-11 shrink-0 items-center gap-ds-2 rounded-ds-sm text-ds-meta font-medium text-arn-accent-soft hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent" href={href}>
          ดูทั้งหมด <span className="sr-only">{title}</span> <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

function ReadBookSection({ id, title, books, icon, mode, ranked, href, emptyMessage }: {
  id: string;
  title: string;
  books: ReadBook[];
  icon: SimpleTitleIconName | "genre";
  mode: ReadModeId;
  ranked?: boolean;
  href?: string;
  emptyMessage?: string;
}) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading href={href} icon={icon} id={id} mode={mode} title={title} />
      {books.length > 0 ? (
        <div data-read-book-grid data-read-preview-row={ranked ? undefined : true} className={`${homeStyles.swipeRow} ds-book-grid gap-ds-3 xl:grid`}>
          {books.map((book, index) => (
            <ReadBookCard book={book} key={book.linkTitle ?? book.title} mode={mode} rank={ranked ? index + 1 : undefined} />
          ))}
        </div>
      ) : <p className="text-ds-body-sm text-arn-muted">{emptyMessage ?? "ยังไม่มีเรื่องในหมวดนี้"}</p>}
    </section>
  );
}

function ReadFeaturedThreads({ mode }: { mode: ReadModeId }) {
  const threads = useCommunityRoomThreads(mode);
  const { pinned, regular } = groupCommunityRoomThreads(mode, threads);
  const posts = [...pinned, ...regular].slice(0, 5);
  const roomLabel = communityRooms[mode].label;

  return (
    <section aria-labelledby="read-featured-threads" className="ds-section border-arn-border-strong px-ds-3 pt-ds-3 md:px-ds-5 md:pt-ds-4">
      <div className="flex items-start justify-between gap-ds-3">
        <div className="min-w-0">
          <h2 className="flex scroll-mt-24 items-center gap-ds-2 text-ds-h3 md:text-ds-h2" id="read-featured-threads">
            <SimpleTitleIcon className="h-5 w-5 shrink-0 md:h-6 md:w-6" colorClassName={headingIconColors[mode]} name="community" />
            <span>ใน{roomLabel}กำลังคุยอะไรกัน?</span>
          </h2>
          <p className="mt-ds-1 text-ds-body-sm text-arn-muted">มาพูดคุยและแลกเปลี่ยนมุมมองกับนักอ่านคนอื่น</p>
        </div>
        <Link className="inline-flex min-h-11 shrink-0 items-center gap-ds-1 rounded-ds-sm text-ds-meta font-medium text-arn-accent-soft transition-colors hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent" href={communityRoomHref(mode)}>
          ไป{roomLabel} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="mt-ds-3 divide-y divide-arn-border border-t border-arn-border">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link className="flex min-h-14 items-center justify-between gap-ds-3 rounded-ds-sm py-ds-3 text-ds-body font-medium transition-colors hover:bg-arn-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-arn-accent" href={`/community/posts/${post.slug}`}>
              <span className="min-w-0 break-words">{post.title}</span>
              <FontAwesomeIcon aria-hidden="true" className="mr-ds-1 h-3 w-3 shrink-0 text-arn-muted" icon={faChevronRight} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type SortOption = "popular" | "liked" | "trending" | "newest" | "oldest";

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: "popular", label: "ความนิยมสูงสุด" },
  { value: "liked", label: "ถูกใจสูงสุด" },
  { value: "trending", label: "กำลังมาแรง" },
  { value: "newest", label: "ใหม่ล่าสุดก่อน" },
  { value: "oldest", label: "เก่าสุดก่อน" },
];

function BooksHeading({ title, subtitle, value, onChange }: { title: string; subtitle: string; value: SortOption; onChange: (value: SortOption) => void }) {
  return (
    <div data-read-catalog-heading className="mb-3 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-[21px] font-medium leading-tight text-white">{title}</h2>
        <p className="mt-1 text-[12px] text-white/50">{subtitle}</p>
      </div>
      <label className="flex shrink-0 items-center gap-2 text-[11px] text-white/50">
        <span>เรียงตาม</span>
        <select
          aria-label="เรียงรายการตาม"
          className="h-9 min-w-[154px] cursor-pointer rounded-[7px] border border-white/10 bg-[#151a17] px-3 text-[12px] text-white/80 outline-none transition hover:border-[#1ed873]/50 focus:border-[#1ed873] focus:ring-1 focus:ring-[#1ed873]/30"
          onChange={(event) => onChange(event.target.value as SortOption)}
          value={value}
        >
          {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  );
}

function uniqueBooks(books: ReadBook[], mode: ReadModeId) {
  const seen = new Set<string>();

  return books.filter((book) => {
    const identity = book.linkTitle ?? displayBookTitle(book.title, book.category, mode);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

function sortBooks<Book extends CategoryBook>(books: Book[], option: SortOption) {
  const sorted = [...books];

  if (option === "popular") return sorted.sort((a, b) => metricValue(b.views) - metricValue(a.views));
  if (option === "liked") return sorted.sort((a, b) => metricValue(b.likes) - metricValue(a.likes));
  if (option === "trending") return sorted.sort((a, b) => (metricValue(b.views) + metricValue(b.likes) * 12) - (metricValue(a.views) + metricValue(a.likes) * 12));
  if (option === "newest") return sorted.reverse();
  return sorted;
}

function stripEditionSuffix(title: string) {
  return title.replace(/\s·\s(?:บทพิเศษ|ฤดูใหม่|ความทรงจำอีกด้าน|หลังวันนั้น)$/, "");
}

function displayBookTitle(title: string, category: string, mode: ReadModeId) {
  const prefix = [`${category} · `, `แฟนฟิค${category}: `, `การ์ตูน${category}: `]
    .find((prefix) => title.startsWith(prefix));
  const name = prefix ? title.slice(prefix.length) : title;
  return mode === "cartoon" ? stripEditionSuffix(name) : name;
}

function getBooksByCategory(category: string, mode: ReadModeId): ReadBook[] {
  const books = getCatalogBooksByMode(mode).filter((book) => book.category === category);
  if (mode !== "fanfic") return books;

  return books.map((book) => {
    const title = getCatalogBookTitle(book);
    const displayTitle = formatCatalogFanficTitle(title, category);
    return displayTitle === title ? book : {
      ...book,
      title: displayTitle,
      linkTitle: book.title,
    };
  });
}

function Pagination({ pageCount, contentLabel, currentPage, onChange }: { pageCount: number; contentLabel: string; currentPage: number; onChange: (page: number) => void }) {
  return (
    <nav aria-label={`เปลี่ยนหน้า${contentLabel}`} className="flex flex-wrap items-center justify-center gap-ds-2">
      <button className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" disabled={currentPage === 1} onClick={() => onChange(currentPage - 1)} type="button">ก่อนหน้า</button>
      <span aria-live="polite" className="text-ds-body-sm text-arn-muted">หน้า {currentPage} / {pageCount}</span>
      <button className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" disabled={currentPage === pageCount} onClick={() => onChange(currentPage + 1)} type="button">ถัดไป</button>
    </nav>
  );
}

const featuredGenreSet = new Set(selectableGenreLabels);
const ageRestrictedMessage = "ต้องยืนยันว่ามีอายุ 18 ปีขึ้นไปก่อนเปิดหมวดนี้";
const readModes: ReadModeId[] = ["novel", "fanfic", "cartoon"];

function booksWithPreviewFirst(books: CategoryBook[], mode: ReadModeId) {
  return uniqueBooks([...selectSwipeBooks(books), ...books], mode);
}

const landingBooks = Object.fromEntries(readModes.map((mode) => {
  const catalog = getCatalogBooksByMode(mode).filter((book) => featuredGenreSet.has(book.category));
  const curated = staffPicks[mode].flatMap((title) => findCatalogBook(title, mode) ?? []);
  const originalBooks = catalog.filter((book) => !isAdditionalCatalogBook(book));
  const additionalBooks = catalog.filter(isAdditionalCatalogBook);
  return [mode, {
    byNewest: [...sortBooks(originalBooks, "newest"), ...additionalBooks],
    trending: sortBooks(catalog, "trending"),
    ranking: selectSwipeBooks(sortBooks(catalog, "popular")),
    picked: selectSwipeBooks([...curated, ...sortBooks(originalBooks, "liked")]),
  }];
})) as Record<ReadModeId, {
  byNewest: CategoryBook[];
  trending: CategoryBook[];
  ranking: CategoryBook[];
  picked: CategoryBook[];
}>;

const discoveryClass = "mx-auto max-w-[1400px] min-w-0 space-y-ds-8 bg-arn-canvas px-ds-2 pb-ds-12 pt-ds-8 text-arn-text";

function useFollowedBooks(mode: ReadModeId, enabled: boolean) {
  const { byNewest } = landingBooks[mode];
  const [followedBooks, setFollowedBooks] = useState<CategoryBook[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const syncFollows = () => {
      const writers = new Set(byNewest.map((book) => book.author).filter(isWriterFollowed));
      setFollowedBooks(byNewest.filter((book) => writers.has(book.author)));
    };
    syncFollows();
    return subscribeWriterFollows(syncFollows);
  }, [byNewest, enabled]);

  return followedBooks;
}

function followedBooksEmptyMessage(mode: ReadModeId) {
  return `ติดตามนักเขียนจากหน้ารายละเอียดเรื่องเพื่อดูผลงาน${modeLabels[mode]}ของพวกเขาที่นี่`;
}

function useAvailableReadBooks(mode: ReadModeId) {
  const [paused, setPaused] = useState(() => new Set<string>());
  useEffect(() => {
    function sync() {
      try { setPaused(readPausedWriterProjectIds()); }
      catch { setPaused(new Set()); }
    }
    sync();
    return subscribeWriterDrafts(sync);
  }, []);

  return (books: ReadBook[]) => paused.size ? books.filter((book) => {
    const project = writerProjectForReader(book.linkTitle ?? book.title, mode);
    return !project || !paused.has(project.id);
  }) : books;
}

function ReadLanding({ mode, isLoggedIn, selectedGenres, onSelectGenres }: {
  mode: ReadModeId;
  isLoggedIn: boolean;
  selectedGenres: string[];
  onSelectGenres: (genres: string[]) => void;
}) {
  const history = useReadingHistory(isLoggedIn, mode);
  const { byNewest, picked, ranking, trending } = landingBooks[mode];
  const followedBooks = useFollowedBooks(mode, isLoggedIn);
  const availableBooks = useAvailableReadBooks(mode);
  const sectionHref = (section: ReadSectionId, category?: string) => readCollectionHref(mode, section, category);

  return (
    <div className={discoveryClass} id="read-discovery">
      {isLoggedIn && (
        <ReadBookSection books={selectSwipeBooks(availableBooks(history))} emptyMessage="เรื่องที่คุณเปิดอ่านจะแสดงที่นี่" href={sectionHref("continue")} icon="bookmark" id="read-continue" mode={mode} title={sectionTitles.continue} />
      )}
      <ReadBookSection books={selectSwipeBooks(availableBooks(trending))} href={sectionHref("trending")} icon="flame" id="read-trending" mode={mode} title={sectionTitles.trending} />
      <ReadBookSection books={availableBooks(ranking)} icon="chart" id="read-top-20" mode={mode} ranked title="Top 20" />
      <ReadFeaturedThreads mode={mode} />
      <ReadBookSection books={availableBooks(picked)} href={sectionHref("staff-picks")} icon="sparkle" id="read-staff-picks" mode={mode} title={sectionTitles["staff-picks"]} />
      {isLoggedIn && (
        <ReadBookSection books={selectSwipeBooks(availableBooks(followedBooks))} emptyMessage={followedBooksEmptyMessage(mode)} href={sectionHref("followed")} icon="users" id="read-followed" mode={mode} title={sectionTitles.followed} />
      )}
      <section aria-labelledby="read-genre-picker" id="read-favorites" className="ds-section scroll-mt-24 border-arn-border-strong p-ds-3 md:px-ds-5 md:py-ds-4">
        <div className="flex items-start justify-between gap-ds-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-ds-2 text-ds-h2" id="read-genre-picker">
              <SimpleTitleIcon className="h-6 w-6 shrink-0" colorClassName={headingIconColors[mode]} name="star" />
              <span>หมวดที่ชื่นชอบ</span>
            </h2>
            <p className="mt-ds-1 pl-ds-8 text-ds-body-sm text-arn-muted xl:text-ds-body">ค้นพบเรื่องอ่านในแนวที่คุณสนใจ</p>
          </div>
          <CategoryFilter favoritesLabel="จัดการหมวด" onSelectGenres={onSelectGenres} selected="" selectedGenres={selectedGenres} />
        </div>
        {selectedGenres.length > 0 ? (
          <ul aria-label="หมวดที่เลือก" className="mt-ds-2 flex flex-wrap gap-ds-2">
            {selectedGenres.map((category, index) => (
              <li key={category}>
                <Link className="ds-chip min-h-8 gap-ds-1 border-arn-border-strong bg-arn-surface px-ds-3 text-ds-meta font-medium leading-normal text-arn-text hover:border-arn-accent hover:text-arn-accent-soft xl:min-h-9 xl:text-ds-h3 xl:font-medium xl:leading-normal" href={`#read-favorite-${index + 1}`}>
                  <GenreIcon green iconClassName="h-4 w-4" label={category} />
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="mt-ds-2 text-ds-body-sm text-arn-muted xl:text-ds-body">ยังไม่ได้เลือกหมวดที่ชื่นชอบ</p>}
      </section>
      {selectedGenres.map((category, index) => (
        <ReadBookSection
          books={selectSwipeBooks(availableBooks(byNewest.filter((book) => book.category === category)))}
          href={sectionHref("genre", category)}
          icon="genre"
          id={`read-favorite-${index + 1}`}
          key={category}
          mode={mode}
          title={category}
        />
      ))}
    </div>
  );
}

export function ReadSectionCollection({ mode, section, category, page }: { mode: ReadModeId; section: string; category?: string; page?: string }) {
  const availableBooks = useAvailableReadBooks(mode);
  const isLoggedIn = useHomeAuth();
  const history = useReadingHistory(section === "continue" && isLoggedIn === true, mode);
  const followedBooks = useFollowedBooks(mode, section === "followed" && isLoggedIn === true);
  const { byNewest, picked, trending } = landingBooks[mode];
  const pageNumber = page && /^[1-9]\d*$/.test(page) ? Number(page) : 1;
  const collectionPage = Number.isSafeInteger(pageNumber) ? pageNumber : 1;
  const backLabel = `กลับหน้ารวม${modeLabels[mode]}`;

  let books: ReadBook[] | undefined;
  let emptyMessage: string | undefined;
  let title = "ไม่พบหมวดนี้";
  switch (section) {
    case "continue":
      title = sectionTitles[section];
      books = history;
      emptyMessage = "เรื่องที่คุณเปิดอ่านจะแสดงที่นี่";
      break;
    case "trending":
      title = sectionTitles[section];
      books = booksWithPreviewFirst(trending, mode);
      break;
    case "staff-picks":
      title = sectionTitles[section];
      books = booksWithPreviewFirst(picked, mode);
      break;
    case "followed":
      title = sectionTitles[section];
      books = booksWithPreviewFirst(followedBooks, mode);
      emptyMessage = followedBooksEmptyMessage(mode);
      break;
    case "genre":
      if (category && (category === "ทั้งหมด" || !Object.hasOwn(categoryBooks, category))) category = undefined;
      title = category ? `${modeLabels[mode]}${category}` : `${modeLabels[mode]}ทั้งหมด`;
      if (category && isAgeRestrictedGenre(category)) {
        books = [];
        emptyMessage = ageRestrictedMessage;
      } else {
        books = booksWithPreviewFirst(category ? byNewest.filter((book) => book.category === category) : byNewest, mode);
      }
      break;
  }

  const backAnchor = books ? (section === "genre" ? "#read-favorites" : `#read-${section}`) : "";
  const membersOnly = section === "continue" || section === "followed";

  return (
    <CollectionPage
      backHref={`${modePaths[mode]}${backAnchor}`}
      backLabel={backLabel}
      emptyMessage={emptyMessage}
      href={(number) => readCollectionHref(mode, section, section === "genre" ? category : undefined, number)}
      isLoggedIn={isLoggedIn}
      items={books && (!membersOnly || isLoggedIn === true) ? availableBooks(books) : undefined}
      membersOnly={membersOnly}
      page={collectionPage}
      renderItems={(visibleBooks) => visibleBooks.map((book) => (
        <ReadBookCard book={book} coverSizes={collectionCoverSizes} key={book.linkTitle ?? book.title} mode={mode} />
      ))}
      title={title}
    />
  );
}

export default function ReadDiscovery({ mode, isLoggedIn, selectedCategory, selectedGenres, onSelectGenres }: {
  mode: ReadModeId;
  isLoggedIn: boolean;
  selectedCategory?: string;
  selectedGenres: string[];
  onSelectGenres: (genres: string[]) => void;
}) {
  if (!selectedCategory) return <ReadLanding isLoggedIn={isLoggedIn} mode={mode} onSelectGenres={onSelectGenres} selectedGenres={selectedGenres} />;
  if (isAgeRestrictedGenre(selectedCategory)) {
    return (
      <section className={`${discoveryClass} scroll-mt-[224px]`} id="read-discovery">
        <div className="ds-card p-ds-4">
          <h2 className="text-ds-h2">{selectedCategory} 18+</h2>
          <p className="mt-ds-2 text-ds-body-sm text-arn-muted">{ageRestrictedMessage}</p>
          <Link className="ds-button-secondary mt-ds-3 min-h-11 px-ds-3" href={`${modePaths[mode]}#read-favorites`}>กลับไปที่หมวดที่ชื่นชอบ</Link>
        </div>
      </section>
    );
  }
  return <ReadCategoryCatalog category={selectedCategory} key={`${mode}:${selectedCategory}`} mode={mode} />;
}

function ReadCategoryCatalog({ category, mode }: { category: string; mode: ReadModeId }) {
  const availableBooks = useAvailableReadBooks(mode);
  const [sortOption, setSortOption] = useState<SortOption>("popular");
  const [catalogPage, setCatalogPage] = useState(1);
  const contentLabel = modeLabels[mode];
  const isAllBooks = category === "ทั้งหมด";
  const catalogBooks = isAllBooks
    ? uniqueBooks([...landingBooks[mode].byNewest].reverse(), mode)
    : getBooksByCategory(category, mode);
  const sortedCatalogBooks = sortBooks(availableBooks(catalogBooks), sortOption);
  const paginationPageCount = Math.max(1, Math.ceil(sortedCatalogBooks.length / 36));
  const activeCatalogPage = Math.min(catalogPage, paginationPageCount);
  const visibleCatalogBooks = sortedCatalogBooks.slice((activeCatalogPage - 1) * 36, activeCatalogPage * 36);

  return (
    <section className={`${discoveryClass} scroll-mt-[224px]`} id="read-discovery">
      <div>
        <Link className="mb-ds-3 inline-flex min-h-11 items-center gap-ds-2 text-ds-body-sm text-arn-accent-soft hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent" href={`${modePaths[mode]}#read-favorites`}>
          <span aria-hidden="true">←</span> กลับหน้ารวม{contentLabel}
        </Link>
        <BooksHeading
          onChange={(nextSortOption) => {
            setSortOption(nextSortOption);
            setCatalogPage(1);
          }}
          subtitle={isAllBooks ? `รวม${contentLabel}หลากหลายหมวดหมู่ไว้ให้คุณค้นพบ` : `รวม${contentLabel}หมวด${category}ที่คัดมาให้คุณ`}
          title={isAllBooks ? `${contentLabel}ทั้งหมด` : `${contentLabel}${category}`}
          value={sortOption}
        />
        <div data-read-book-grid className="ds-book-grid grid grid-cols-2 gap-x-ds-3 gap-y-ds-6 md:grid-cols-3">
          {visibleCatalogBooks.map((book) => <ReadBookCard book={book} mode={mode} key={book.linkTitle ?? book.title} />)}
        </div>
        {visibleCatalogBooks.length === 0 && <p className="text-ds-body-sm text-arn-muted">ยังไม่มีเรื่องในหมวดนี้</p>}
      </div>
      {paginationPageCount > 1 && <Pagination contentLabel={contentLabel} currentPage={activeCatalogPage} onChange={setCatalogPage} pageCount={paginationPageCount} />}
    </section>
  );
}

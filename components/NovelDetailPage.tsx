"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { faBookmark, faCommentDots, faShareNodes, faShieldHalved, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import UnbuiltPageGuard from "@/components/UnbuiltPageGuard";
import BookshelfToggleButton from "@/components/BookshelfToggleButton";
import BookCardInfo, { BookCompletedBadge } from "@/components/BookCardInfo";
import StoryMetadata from "@/components/StoryMetadata";
import StoryDiscussions from "@/components/StoryDiscussions";
import { RichTextContent } from "@/components/RichTextEditor";
import { bookRatings, type BookRating } from "@/data/bookRatings";
import type { NovelDetails } from "@/data/novelDetails";
import type { ReaderBio } from "@/data/reader-preferences";
import { hasWriterIntroduction } from "@/data/writer-synopsis";
import { recordStoryOpen } from "@/data/readingHistory";
import useWriterFollow from "@/components/useWriterFollow";
import styles from "./NovelDetailPage.module.css";

type IconName =
  | "book"
  | "heart"
  | "check"
  | "lock"
  | "link"
  | "chevron"
  | "sparkle"
  | "verified"
  | "close";
const paths: Record<IconName, string> = {
  book: "M12 5v15m0-15C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z",
  heart:
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  check: "m5 12 4 4L19 6",
  lock: "M6 10h12v11H6V10Zm2 0V6a4 4 0 0 1 8 0v4m-4 4v3",
  link: "m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 0-6-6l-4 4a4 4 0 0 0 0 6",
  chevron: "m9 5 7 7-7 7",
  sparkle: "m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z",
  verified:
    "m12 2 3 2 3.5.5.5 3.5 2 4-2 3-.5 3.5-3.5.5-3 2-3-2-3.5-.5-.5-3.5-2-3 2-4 .5-3.5L9 4l3-2Zm-4 9 3 3 5-6",
  close: "m6 6 12 12M6 18 18 6",
};

const introductionAccent = {
  novel: "text-section-novel",
  fanfic: "text-section-fanfic",
  cartoon: "text-section-cartoon",
} satisfies Record<NovelDetails["mode"], string>;

function Icon({
  name,
  className = "",
  filled = false,
}: {
  name: IconName;
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const elements = ref.current?.querySelectorAll<HTMLElement>(
        'button, a[href], input, textarea, select, [tabindex="0"]',
      );
      if (!elements?.length) {
        event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === ref.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          document.activeElement === ref.current)
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus();
    };
  }, [onClose]);
  return (
    <div className={styles.dialogOverlay} onClick={onClose}>
      <div
        aria-modal="true"
        aria-labelledby="novel-dialog-title"
        className={`ds-card ${styles.dialog}`}
        role="dialog"
        ref={ref}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-6">
          <h2 className="text-ds-h3" id="novel-dialog-title">
            {title}
          </h2>
          <button
            type="button"
            aria-label="ปิดหน้าต่าง"
            onClick={onClose}
            className="rounded-md p-1 text-arn-muted hover:text-arn-text"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function BookRow({
  books,
  mode,
}: {
  books: NovelDetails["relatedBooks"];
  mode: NovelDetails["mode"];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const update = () => setHasOverflow(row.scrollWidth > row.clientWidth);
    const observer = new ResizeObserver(update);
    update();
    observer.observe(row);
    return () => observer.disconnect();
  }, [books]);

  function scrollBooks(direction: number) {
    const row = ref.current;
    if (!row) return;
    const gap = Number.parseFloat(window.getComputedStyle(row).columnGap);
    row.scrollBy({ left: direction * (row.clientWidth + gap), behavior: "smooth" });
  }
  const modePath = {
    novel: "/read",
    fanfic: "/read/fanfic",
    cartoon: "/read/cartoon",
  }[mode];
  return (
    <div className="relative">
      <div
        ref={ref}
        className={styles.bookRow}
      >
        {books.map((book) => (
          <Link
            href={`${modePath}?title=${encodeURIComponent(book.title)}`}
            className={`group ${styles.bookCard}`}
            key={book.title}
          >
            <div className="relative aspect-[2/3] overflow-hidden rounded-ds-md border border-arn-border">
              <Image
                src={book.image}
                alt={`ปกเรื่อง ${book.displayTitle}`}
                fill
                sizes="(min-width: 1280px) 220px, (min-width: 768px) 24vw, 42vw"
                className="object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              <BookCompletedBadge book={book} />
            </div>
            <BookCardInfo title={book.displayTitle} author={book.author} mode={mode} format={book.format} stats={book} />
          </Link>
        ))}
      </div>
      {hasOverflow && (
        <>
          <button
            className={`${styles.carouselButton} ${styles.carouselPrevious}`}
            aria-label="ดูเรื่องแนะนำก่อนหน้า"
            onClick={() => scrollBooks(-1)}
          >
            <Icon name="chevron" className="rotate-180" />
          </button>
          <button
            className={`${styles.carouselButton} ${styles.carouselNext}`}
            aria-label="ดูเรื่องแนะนำถัดไป"
            onClick={() => scrollBooks(1)}
          >
            <Icon name="chevron" />
          </button>
        </>
      )}
    </div>
  );
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function StoryShareDialog({ title, url, onClose }: { title: string; url: string; onClose: () => void }) {
  const linkInput = useRef<HTMLInputElement>(null);
  const linkId = useId();
  const [notice, setNotice] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("คัดลอกลิงก์เรื่องนี้แล้ว");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setNotice("เลือกลิงก์ไว้แล้ว คุณสามารถกดคัดลอกได้");
    }
  }

  function share(network: "line" | "x" | "facebook") {
    const encodedUrl = encodeURIComponent(url);
    const text = encodeURIComponent(`${title} — มาอ่านด้วยกันที่ ARN SPACE`);
    const destinations = {
      line: `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${text}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    };
    window.open(destinations[network], "_blank", "noopener,noreferrer,width=640,height=600");
  }

  return (
    <Dialog title="แชร์เรื่องนี้" onClose={onClose}>
      <label className="text-ds-body-sm font-medium" htmlFor={linkId}>ลิงก์เรื่อง</label>
      <div className="mt-ds-2 flex flex-col gap-ds-2 sm:flex-row">
        <input
          autoComplete="off"
          className="ds-input min-h-11 w-full min-w-0 px-ds-3 text-ds-body-sm"
          id={linkId}
          onFocus={(event) => event.currentTarget.select()}
          readOnly
          ref={linkInput}
          type="url"
          value={url}
        />
        <button type="button" className="ds-button-primary min-h-11 shrink-0 gap-ds-2 px-ds-3" onClick={copyLink}>
          <Icon name="link" className="!h-4 !w-4" />
          คัดลอกลิงก์
        </button>
      </div>
      <p className={notice ? "mt-ds-2 text-ds-body-sm text-arn-accent-soft" : "sr-only"} role="status">{notice}</p>
      <div className="mt-ds-4 flex flex-wrap gap-ds-2">
        <button type="button" className="ds-button-secondary min-h-11 px-ds-3" onClick={() => share("line")}>LINE</button>
        <button type="button" className="ds-button-secondary min-h-11 px-ds-3" onClick={() => share("x")}>X</button>
        <button type="button" className="ds-button-secondary min-h-11 px-ds-3" onClick={() => share("facebook")}>Facebook</button>
      </div>
    </Dialog>
  );
}

function StoryRatingBadge({ rating }: { rating: BookRating }) {
  const tooltipId = useId();
  const group = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<"preview" | "pinned" | null>(null);
  const ratingInfo = bookRatings.find(({ id }) => id === rating);

  useEffect(() => {
    if (!mode) return;

    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setMode(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMode(null);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mode]);

  if (!ratingInfo) return null;

  function preview() {
    setMode((current) => current ?? "preview");
  }

  return (
    <div
      ref={group}
      className="flex flex-wrap items-center gap-x-ds-2 gap-y-ds-1"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !trigger.current?.matches(":focus-visible")) {
          setMode((current) => current === "preview" ? null : current);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="ds-chip inline-flex min-h-11 items-center gap-ds-1 px-ds-3 text-ds-meta font-semibold text-[var(--arn-status-warning)] hover:border-arn-border-strong"
        aria-label={`เรตเนื้อหา ${rating}`}
        aria-describedby={tooltipId}
        aria-expanded={mode !== null}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") preview(); }}
        onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) preview(); }}
        onBlur={() => setMode(null)}
        onClick={() => setMode((current) => current === "pinned" ? null : "pinned")}
      >
        <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />{rating}
      </button>
      <span className="text-ds-body-sm text-arn-muted">{ratingInfo.label}</span>
      <div
        className="absolute left-0 top-full z-10 w-80 max-w-full pt-ds-1"
        hidden={!mode}
        id={tooltipId}
        role="tooltip"
      >
        <div className="rounded-ds-md border border-arn-border-strong bg-arn-raised p-ds-3 shadow-ds-floating">
          <p className="text-ds-body-sm font-semibold text-arn-text">{ratingInfo.label}</p>
          <p className="mt-ds-1 break-words text-ds-body-sm text-arn-muted">{ratingInfo.description}</p>
        </div>
      </div>
    </div>
  );
}

export default function NovelDetailPage({ novel, projectId, writerIntroduction, writerPreview }: {
  novel: NovelDetails;
  projectId?: string;
  writerIntroduction?: ReaderBio;
  writerPreview?: { href: string; projectHref: string };
}) {
  useEffect(() => {
    if (!writerPreview) recordStoryOpen({ title: novel.catalogTitle, openedTitle: novel.storageTitle, mode: novel.mode });
  }, [novel.catalogTitle, novel.storageTitle, novel.mode, writerPreview]);

  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [sort, setSort] = useState("latest");
  const [liked, setLiked] = useState(false);
  const { followed, toggleFollow } = useWriterFollow(novel.author);
  const [episode, setEpisode] = useState<
    NovelDetails["episodes"][number] | null
  >(null);
  const [notice, setNotice] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const closeEpisode = useCallback(() => setEpisode(null), []);
  const closeShare = useCallback(() => setShareOpen(false), []);
  const stateKey = `arnspace-novel:${novel.storageTitle}`;
  const { characters } = novel;
  const compactCharacters = characters.length > 2;
  const characterImageSizes = `(768px <= width < 1280px) 150px, (640px <= width < 1536px) and (pointer: coarse) 150px, (min-width: 1280px) 128px, ${compactCharacters ? "30vw" : "45vw"}`;
  const catalogIntroduction = writerIntroduction ? undefined : novel.introduction;
  const introductionDocument = writerIntroduction && hasWriterIntroduction(writerIntroduction) ? writerIntroduction : undefined;

  useEffect(() => {
    setLiked(readStored<boolean>(`${stateKey}:liked`, false) === true);
  }, [stateKey]);

  useEffect(() => {
    function scrollToDiscussionsFromLegacyLink() {
      if (window.location.hash === "#reader-reviews") {
        document.getElementById("story-discussions")?.scrollIntoView({ block: "start" });
      }
    }
    scrollToDiscussionsFromLegacyLink();
    window.addEventListener("hashchange", scrollToDiscussionsFromLegacyLink);
    return () => window.removeEventListener("hashchange", scrollToDiscussionsFromLegacyLink);
  }, [stateKey]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const save = (key: string, value: unknown) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setNotice(
        "เบราว์เซอร์ไม่อนุญาตให้บันทึกข้อมูล การเปลี่ยนแปลงจะอยู่ในหน้านี้เท่านั้น",
      );
    }
  };
  const sortedEpisodes = [...novel.episodes].sort((a, b) =>
    sort === "latest" ? b.number - a.number : a.number - b.number,
  );
  const visibleEpisodes = showAll ? sortedEpisodes : sortedEpisodes.slice(0, 7);
  const continueEpisode = novel.episodes.find(
    (item) => item.number === novel.continueEpisode,
  );
  const isChat = novel.format === "chat";
  const openEpisode = (item: NovelDetails["episodes"][number]) => {
    if (item.locked) {
      setEpisode(item);
      return;
    }
    if (writerPreview) {
      router.push(`${writerPreview.href}&episode=${item.number}`);
      return;
    }
    const params = new URLSearchParams({
      title: novel.storageTitle,
      episode: String(item.number),
      mode: novel.mode,
    });
    if (projectId) params.set("project", projectId);
    router.push(`/read/episode?${params.toString()}`);
  };
  const statusLabel = novel.status === "ongoing" ? "กำลังเขียน" : "จบแล้ว";
  const likeLabel = liked ? "ยกเลิกถูกใจเรื่องนี้" : "ถูกใจเรื่องนี้";
  const contentLabel = {
    novel: "นิยาย",
    fanfic: "แฟนฟิค",
    cartoon: "การ์ตูน",
  }[novel.mode];
  const contentPath = {
    novel: "/read",
    fanfic: "/read/fanfic",
    cartoon: "/read/cartoon",
  }[novel.mode];

  const shareUrl = new URL(contentPath, "https://arnspace.com");
  shareUrl.searchParams.set("title", novel.catalogTitle);

  return (
    <div className={`ds-page-shell min-h-screen ${styles.page}`}>
      <CompactPageHeader
        backHref={writerPreview?.projectHref ?? contentPath}
        backLabel={writerPreview ? "กลับหน้าจัดการเรื่อง" : "กลับไปหน้าก่อนหน้า"}
        browserBack={!writerPreview}
        brandHref={writerPreview ? "/write/projects" : "/"}
        context="รายละเอียดเรื่อง"
        title={novel.title}
        sticky
      />
      <div className={styles.backdrop} aria-hidden="true">
        <Image
          src={novel.image}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-top"
          preload
        />
        <div className={styles.backdropShade} />
      </div>
      <UnbuiltPageGuard>
        <main className={styles.body}>
          {writerPreview ? <p className="mb-ds-4 rounded-ds-md border border-arn-border bg-arn-surface px-ds-3 py-ds-2 text-ds-body-sm text-arn-muted">
            ตัวอย่างสำหรับนักเขียน · อาจมีตอนที่ยังไม่เผยแพร่
          </p> : <nav
            aria-label="เส้นทางนำทาง"
            className="mb-8 flex flex-wrap items-center gap-3 text-ds-meta text-arn-muted"
          >
            <Link href="/">หน้าแรก</Link>
            <Icon name="chevron" className="!h-3 !w-3" />
            <Link href={contentPath}>{contentLabel}</Link>
            <Icon name="chevron" className="!h-3 !w-3" />
            <Link href={`${contentPath}?category=${encodeURIComponent(novel.category)}`}>
              {novel.category}
            </Link>
            <Icon name="chevron" className="!h-3 !w-3" />
            <span aria-current="page" className="text-arn-text">
              {novel.title}
            </span>
          </nav>}
          <div className="min-w-0 space-y-5">
            <section className="grid grid-cols-1 gap-ds-5 pb-ds-5 md:grid-cols-[240px_minmax(0,1fr)] md:gap-ds-6 xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-ds-8 xl:px-ds-2" aria-labelledby="novel-title">
              <div className={`${styles.cover} mx-auto w-[200px] max-w-full md:mx-0 md:w-full`}>
                <Image
                  src={novel.image}
                  alt={`ปกเรื่อง ${novel.title}`}
                  fill
                  sizes="(min-width: 1280px) 280px, (min-width: 768px) 240px, 200px"
                  className="object-cover"
                  preload
                />
              </div>
              <div className="flex min-w-0 flex-col items-start justify-center py-2">
                <div className="relative flex max-w-full flex-wrap items-center gap-ds-2">
                  <span className={styles.status}>{statusLabel}</span>
                  <StoryRatingBadge rating={novel.bookRating} />
                </div>
                <h1 id="novel-title" className={styles.heroHeading}>
                  {novel.title}
                </h1>
                {novel.subtitle && (
                  <p className={styles.subtitle}>{novel.subtitle}</p>
                )}
                <div className="mt-ds-3 flex max-w-full flex-wrap items-center gap-ds-2">
                  <Link
                    href={`/writers/${novel.authorSlug}`}
                    className="inline-flex min-h-11 min-w-0 max-w-full items-center gap-ds-2 text-ds-body text-arn-muted"
                  >
                    โดย <span className="min-w-0 break-words font-medium text-arn-text">{novel.author}</span>
                    <Icon name="verified" className="!h-4 !w-4 text-arn-accent" />
                  </Link>
                  {!writerPreview && <button
                    type="button"
                    aria-pressed={followed}
                    className={`ds-button-secondary min-h-11 gap-ds-1 px-ds-3 ${followed ? "border-arn-accent text-arn-accent-soft" : ""}`}
                    onClick={toggleFollow}
                  >
                    {followed && <Icon name="check" className="!h-4 !w-4" />}
                    {followed ? "กำลังติดตาม" : "ติดตาม"}
                  </button>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="ds-chip px-ds-3 text-ds-meta font-medium text-arn-accent-soft">
                    <span className="sr-only">หมวดหลัก </span>{novel.category}
                  </span>
                  {novel.secondaryCategories.map((category) => (
                    <span className="ds-chip px-ds-3 text-ds-meta" key={category}>
                      <span className="sr-only">หมวดรอง </span>{category}
                    </span>
                  ))}
                  {isChat && (
                    <span className="ds-chip inline-flex items-center gap-ds-1 px-ds-3 text-ds-meta text-arn-accent-soft">
                      <FontAwesomeIcon aria-hidden="true" icon={faCommentDots} className="h-3.5 w-3.5" />
                      แบบแชท
                    </span>
                  )}
                </div>
                <div className="mt-ds-4">
                  <StoryMetadata episodes={String(novel.episodes.length)} views={novel.views} likes={novel.likes} />
                </div>
                <div className="mt-ds-5 flex w-full flex-wrap items-center gap-ds-2">
                  {continueEpisode && <button
                    type="button"
                    className="ds-button-primary min-h-11 w-full gap-ds-2 px-ds-5 shadow-ds-glow sm:w-auto"
                    onClick={() => openEpisode(continueEpisode)}
                  >
                    <Icon name="book" />
                    {writerPreview ? "เริ่มอ่านตัวอย่าง" : isChat ? "เริ่มอ่านแชท" : `อ่านต่อ ตอนที่ ${novel.continueEpisode}`}
                  </button>}
                  {!writerPreview && <div className="flex flex-wrap gap-ds-2" role="group" aria-label="การจัดการเรื่อง">
                    <BookshelfToggleButton
                      title={novel.catalogTitle}
                      mode={novel.mode}
                      icon={<FontAwesomeIcon icon={faBookmark} aria-hidden="true" className="h-4 w-4" />}
                      className="ds-button-secondary h-11 w-11"
                      iconOnly
                    />
                    <button
                      type="button"
                      className="ds-button-secondary h-11 w-11"
                      aria-label={likeLabel}
                      title={likeLabel}
                      aria-pressed={liked}
                      onClick={() => {
                        setLiked(!liked);
                        save(`${stateKey}:liked`, !liked);
                      }}
                    >
                      <Icon name="heart" filled={liked} className={liked ? "text-[var(--arn-status-danger)]" : ""} />
                    </button>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label="แชร์เรื่องนี้"
                      title="แชร์เรื่องนี้"
                      className="ds-button-secondary h-11 w-11"
                      onClick={() => setShareOpen(true)}
                    >
                      <FontAwesomeIcon icon={faShareNodes} className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>}
                </div>
              </div>
            </section>

            <section className={`ds-card ${styles.card} p-6`}>
              {novel.synopsis.trim() && (
                <>
                  <h2 className="mb-4 flex items-center gap-3 text-ds-h3">
                    <Icon name="sparkle" className="text-[var(--arn-status-warning)]" />
                    {writerIntroduction ? "คำโปรย" : "เรื่องย่อ"}
                  </h2>
                  <p className="whitespace-pre-wrap break-words text-ds-body leading-7 text-arn-muted">{novel.synopsis}</p>
                </>
              )}
              {!writerIntroduction && <p className="mt-ds-3 text-ds-body leading-7 text-arn-muted">
                บางการเดินทางไม่ได้เปลี่ยนเพียงปลายทาง
                แต่เปลี่ยนคนที่ออกเดินทางด้วย เรื่องราวของคำสัญญา การสูญเสีย
                และความหวังที่ยังเปล่งแสงแม้ในคืนที่มืดที่สุด
              </p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {novel.tags.map((tag) => (
                  <Link
                    className={styles.tag}
                    href={`/read?tag=${encodeURIComponent(tag)}`}
                    key={tag}
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
              <p className="mt-ds-3 text-ds-caption text-arn-muted">
                ผลงานต้นฉบับสงวนลิขสิทธิ์โดย {novel.author} กรุณาไม่คัดลอกหรือเผยแพร่ซ้ำโดยไม่ได้รับอนุญาต
              </p>
            </section>

            {characters.length > 0 && <section className={`ds-card ${styles.card} p-ds-4 md:p-ds-6`} aria-labelledby="novel-characters">
              <h2 id="novel-characters" className="mb-ds-4 text-ds-h3">แนะนำตัวละคร</h2>
              <ul role="list" className={`grid gap-ds-3 md:gap-ds-4 ${styles.characterGrid} ${compactCharacters ? styles.compactCharacterGrid : ""}`}>
                {characters.map((character) => (
                  <li key={character.id ?? character.name} className="overflow-hidden rounded-ds-md border border-arn-border bg-arn-surface">
                    <div className="relative grid aspect-square place-items-center bg-arn-raised">
                      {character.image ? <Image src={character.image} alt={`ภาพตัวละคร ${character.name}`} fill
                        unoptimized={character.image.startsWith("data:")} sizes={characterImageSizes} className="object-cover" /> : (
                        <FontAwesomeIcon icon={faUser} className="h-8 w-8 text-arn-muted" aria-hidden="true" />
                      )}
                    </div>
                    <p className="break-words px-ds-3 py-ds-2 text-ds-body font-medium">{character.name}</p>
                  </li>
                ))}
              </ul>
            </section>}

            {(introductionDocument || catalogIntroduction) && <section className={`ds-card ${styles.card} p-ds-4 md:p-ds-6`} aria-labelledby="novel-introduction">
              <h2 id="novel-introduction" className="mb-ds-4 text-ds-h3">แนะนำเรื่อง</h2>
              {introductionDocument && <div className="max-w-[76ch]"><RichTextContent value={introductionDocument} synopsis /></div>}
              {catalogIntroduction && (
                <div className="max-w-prose space-y-ds-4 break-words text-ds-body leading-7 text-arn-muted">
                  <p><strong className={`font-semibold ${introductionAccent[novel.mode]}`}>{catalogIntroduction.hook}</strong></p>
                  {catalogIntroduction.contentWarning && (
                    <div className="rounded-ds-md border border-arn-border bg-arn-surface-soft p-ds-3">
                      <h3 className="font-semibold text-[var(--arn-status-warning)]">คำเตือนเนื้อหา</h3>
                      <p>{catalogIntroduction.contentWarning}</p>
                    </div>
                  )}
                  {catalogIntroduction.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  <div className="border-t border-arn-border pt-ds-4">
                    <h3 className="font-semibold text-arn-text">คำแนะนำก่อนอ่าน</h3>
                    <p>{catalogIntroduction.readingNote}</p>
                  </div>
                </div>
              )}
            </section>}

            {!isChat && continueEpisode && <section
              className={`ds-card ${styles.card} flex flex-wrap items-center gap-5 p-5`}
            >
              <Image
                src={novel.image}
                alt=""
                width={56}
                height={84}
                className="rounded-md object-cover"
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-ds-body font-medium">
                  อ่านต่อจากที่ค้างไว้
                </h2>
                <p className="mt-1 text-ds-meta text-arn-muted">
                  ตอนที่ {Math.max(1, novel.continueEpisode - 1)} ·{" "}
                  {
                    novel.episodes.find(
                      (item) =>
                        item.number ===
                        Math.max(1, novel.continueEpisode - 1),
                    )?.title
                  }
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <progress
                    value={68}
                    max={100}
                    aria-label="อ่านแล้ว 68 เปอร์เซ็นต์"
                    className={styles.progress}
                  />
                  <span className="text-ds-meta text-arn-muted">
                    68%
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="ds-button-secondary min-h-11 px-6 text-arn-accent shadow-ds-glow"
                onClick={() => openEpisode(continueEpisode)}
              >
                อ่านต่อ ตอนที่ {novel.continueEpisode}
              </button>
            </section>}
            <section
              className={`ds-card ${styles.card} overflow-hidden`}
              aria-labelledby="novel-episodes"
            >
              <div className="flex flex-wrap items-center justify-between gap-ds-3 border-b border-arn-border px-ds-5 py-ds-4">
                <h2 id="novel-episodes" className="flex flex-wrap items-center gap-ds-2 text-ds-h3">
                  <Icon
                    name="sparkle"
                    className="!h-4 !w-4 text-[var(--arn-status-warning)]"
                  />
                  ตอนทั้งหมด
                  <span className="ds-chip px-ds-2 text-ds-meta">{novel.episodes.length} ตอน</span>
                </h2>
                <select
                  aria-label="เรียงลำดับตอน"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="ds-input min-h-11 px-ds-3 py-ds-2 text-ds-meta"
                >
                  <option value="latest">เรียง: ล่าสุด</option>
                  <option value="first">เรียง: ตอนแรก</option>
                </select>
              </div>
              <ol className="px-5">
                {visibleEpisodes.map((item) => (
                  <li key={item.number} className={styles.episodeRow}>
                    <span className="text-ds-meta text-arn-muted">
                      {item.number}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEpisode(item)}
                      className="ds-focus flex min-h-11 min-w-0 items-center gap-3 text-left text-ds-body-sm hover:text-arn-accent-soft"
                    >
                      <span className="truncate">{item.title}</span>
                      {item.isNew && (
                        <span className={styles.newBadge}>ใหม่</span>
                      )}
                    </button>
                    <time
                      dateTime={item.date}
                      className="text-ds-caption text-arn-subtle"
                    >
                      {formatDate(item.date)}
                    </time>
                    <span
                      aria-label={
                        item.locked
                          ? "ตอนล่วงหน้า ยังไม่เปิดให้อ่าน"
                          : "เปิดให้อ่านแล้ว"
                      }
                    >
                      <Icon
                        name={item.locked ? "lock" : "check"}
                        className={`!h-4 !w-4 ${item.locked ? "text-arn-subtle" : "text-section-novel"}`}
                      />
                    </span>
                  </li>
                ))}
              </ol>
              {!visibleEpisodes.length && (
                <p className="p-8 text-center text-ds-body-sm text-arn-muted">
                  ยังไม่มีตอน
                </p>
              )}
              {sortedEpisodes.length > 7 && (
                <button
                  type="button"
                  className="w-full border-t border-arn-border py-3 text-ds-meta text-section-novel hover:bg-arn-raised"
                  aria-expanded={showAll}
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll
                    ? "แสดงน้อยลง"
                    : `ดูตอนทั้งหมด ${novel.episodes.length} ตอน`}
                </button>
              )}
            </section>

            {!writerPreview && <StoryDiscussions novel={novel} />}

            {!writerPreview && novel.relatedBooks.length > 0 && (
              <section className={`ds-card ${styles.card} p-ds-4 md:p-ds-6`} aria-labelledby="novel-recommendations">
                <h2 id="novel-recommendations" className="mb-ds-4 flex items-center gap-ds-2 text-ds-h3">
                  <Icon name="sparkle" className="text-[var(--arn-status-warning)]" />
                  ถ้าชอบเรื่องนี้ คุณอาจชอบ
                </h2>
                <BookRow books={novel.relatedBooks} mode={novel.mode} />
              </section>
            )}
          </div>
        </main>
        <Footer responsive={isChat} />
      </UnbuiltPageGuard>
      <div
        aria-live="polite"
        role="status"
        className={notice ? styles.toast : "sr-only"}
      >
        {notice}
      </div>
      {shareOpen && (
        <StoryShareDialog title={novel.title} url={shareUrl.href} onClose={closeShare} />
      )}
      {episode && (
        <Dialog
          title={`ตอนที่ ${episode.number} · ${episode.title}`}
          onClose={closeEpisode}
        >
          <div className="text-center">
            <Icon
              name="lock"
              className="mx-auto !h-10 !w-10 text-[var(--arn-status-warning)]"
            />
            <p className="mt-4 text-ds-body">ตอนนี้ยังไม่เปิดให้อ่าน</p>
            <p className="mt-2 text-ds-body-sm text-arn-muted">
              นักเขียนกำลังเตรียมตอนนี้ให้สมบูรณ์ ติดตามเรื่องไว้เพื่อกลับมาอ่านเมื่อเปิดเผยแพร่
            </p>
            <button
              type="button"
              className="ds-button-primary mt-6 px-6"
              onClick={() => setEpisode(null)}
            >
              กลับไปหน้ารายละเอียด
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

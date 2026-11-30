"use client";

import { faCheck, faIdCard, faLock, faShieldHalved, faSliders, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AgeVerificationMockup from "@/components/AgeVerificationMockup";
import { isAgeRestrictedGenre, maxSelectedGenres } from "@/data/reader-preferences";

type Category = {
  label: string;
  lines?: readonly string[];
  special?: boolean;
  genreMenu?: boolean;
  menuOnly?: boolean;
  color: string;
  icon: "all" | "more" | "heart" | "double-heart" | "spark" | "bookmark" | "trending" | "flame" | "book" | "check" | "bl" | "gl" | "fantasy" | "china" | "isekai" | "romance-fantasy" | "drama" | "detective" | "mystery" | "horror" | "action" | "sci-fi" | "life" | "comedy" | "anime" | "game" | "tv" | "other";
};

const genreCategories: Category[] = [
  { label: "ทั้งหมด", color: "text-[#45ee83]", icon: "all" },
  { label: "โรแมนติก", color: "text-[#f04d9b]", icon: "double-heart" },
  { label: "วาย", color: "text-[#478fff]", icon: "bl" },
  { label: "ยูริ", color: "text-[#fc6680]", icon: "gl" },
  { label: "แฟนตาซี", color: "text-[#9869ff]", icon: "fantasy" },
  { label: "จีนโบราณ", color: "text-[#f2b84b]", icon: "china" },
  { label: "เกิดใหม่", color: "text-[#31d6c0]", icon: "isekai" },
  { label: "ลึกลับ", color: "text-[#c7ccd0]", icon: "mystery" },
  { label: "สยองขวัญ", color: "text-[#bc79ff]", icon: "horror" },
  { label: "แอ๊กชั่น", color: "text-[#ff6d55]", icon: "action" },
  { label: "ไซไฟ", color: "text-[#42e7e0]", icon: "sci-fi" },
  { label: "คอมเมดี้", color: "text-[#f4cf4e]", icon: "comedy" },
  { label: "รักผู้ใหญ่", color: "text-[#f28baf]", icon: "romance-fantasy", menuOnly: true },
  { label: "วายห้องลับ", color: "text-[#76a9ff]", icon: "bl", menuOnly: true },
  { label: "ยูริห้องลับ", color: "text-[#ff91ae]", icon: "gl", menuOnly: true },
  { label: "ดราม่าเข้มข้น", color: "text-[#ff8d78]", icon: "drama", menuOnly: true },
  { label: "โรแมนซ์แฟนตาซี", color: "text-[#d28cff]", icon: "romance-fantasy", menuOnly: true },
  { label: "เกมและโลกเสมือน", color: "text-[#77b7ff]", icon: "game", menuOnly: true },
  { label: "อนิเมะ", color: "text-[#f5a1ff]", icon: "anime", menuOnly: true },
  { label: "แฟชั่นและไลฟ์สไตล์", color: "text-[#69e6c2]", icon: "life", menuOnly: true },
  { label: "เรทผู้ใหญ่", color: "text-[#ff7899]", icon: "drama", menuOnly: true },
  { label: "โรแมนติกผู้ใหญ่", color: "text-[#f28baf]", icon: "romance-fantasy", menuOnly: true },
  { label: "อนิเมะผู้ใหญ่", color: "text-[#f5a1ff]", icon: "anime", menuOnly: true },
];

const categories: Category[] = [
  ...genreCategories.filter((category) => !category.menuOnly && category.label !== "ไซไฟ" && category.label !== "คอมเมดี้"),
  { label: "ปรับแต่ง", color: "text-[#45ee83]", icon: "more", special: true, genreMenu: true },
];

const genreOptions = genreCategories.filter((category) => category.label !== "ทั้งหมด");
export const selectableGenreLabels = genreOptions.map((category) => category.label).filter((label) => !isAgeRestrictedGenre(label));
export const defaultGenreSelection = selectableGenreLabels.slice(0, maxSelectedGenres);

const homeCategories: Category[] = [
  { label: "สำหรับคุณ", lines: ["สำหรับคุณ", "คัดสรรพิเศษเพื่อคุณ"], color: "text-[#20e99a]", icon: "heart" },
  { label: "อ่านต่อ", lines: ["อ่านต่อ", "คลิกไปที่เรื่องที่ค้างไว้"], color: "text-white/80", icon: "bookmark" },
  { label: "กำลังมาแรง", lines: ["กำลังมาแรง", "เรื่องที่เป็นกระแสนิยม"], color: "text-white/80", icon: "trending" },
  { label: "จากที่ติดตาม", lines: ["จากที่ติดตาม", "อัปเดตจากนักเขียนที่คุณติดตาม"], color: "text-white/80", icon: "book" },
  { label: "เรื่องจบแล้ว", lines: ["เรื่องจบแล้ว", "เรื่องที่จบไปแล้ว"], color: "text-white/80", icon: "check" },
];

const rasterCategoryIcons: Partial<Record<Category["icon"], { src: string; mask: string }>> = {
  bl: { src: "/images/category-bl.png", mask: "[mask-image:url('/images/category-bl.png')]" },
  gl: { src: "/images/category-yuri.png", mask: "[mask-image:url('/images/category-yuri.png')]" },
  action: { src: "/images/category-action.png", mask: "[mask-image:url('/images/category-action.png')]" },
};

function CategoryIcon({ type, className, monochrome = false }: { type: Category["icon"]; className?: string; monochrome?: boolean }) {
  const rasterIcon = rasterCategoryIcons[type];
  if (rasterIcon) {
    const size = className ?? "h-5 w-5";
    if (monochrome) {
      return <span aria-hidden="true" className={`block bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] ${size} ${rasterIcon.mask}`} />;
    }
    return <Image alt="" aria-hidden="true" className={`${size} object-contain`} height={737} src={rasterIcon.src} width={737} />;
  }

  const common = {
    "aria-hidden": true,
    className: className ?? "h-7 w-7",
    fill: "none",
    viewBox: "0 0 24 24",
  };

  switch (type) {
    case "all":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="2.6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="8" r="2.6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="8" cy="16" r="2.6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="2.6" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <circle cx="6.5" cy="12" r="1.6" fill="currentColor" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
          <circle cx="17.5" cy="12" r="1.6" fill="currentColor" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 19.2S4.2 14.8 4.2 9.3a3.7 3.7 0 0 1 6.6-2.3L12 8.3l1.2-1.3a3.7 3.7 0 0 1 6.6 2.3c0 5.5-7.8 9.9-7.8 9.9Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      );
    case "bookmark":
      return (
        <svg {...common}>
          <path d="M7 4.5h10a1.5 1.5 0 0 1 1.5 1.5v13l-6.5-3.8-6.5 3.8V6A1.5 1.5 0 0 1 7 4.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
    case "trending":
      return (
        <svg {...common}>
          <path d="m4.5 17.5 4.8-4.7 3.2 2.8 6.9-7.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <path d="M15.8 8.5h3.6v3.6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      );
    case "flame":
      return (
        <svg {...common}>
          <path d="M13.7 3.2c.3 3.1-1 4.4-2.4 5.7-1.2 1.1-2.3 2.2-2.3 4.4 0 1.4.9 2.6 2.2 3.1-.7-1.6-.1-3.2 1.1-4.2.2 1.5 1.6 2.2 2.2 3.3.3.5.5 1.1.5 1.8 0 .7-.2 1.4-.6 2 2.1-.8 3.6-2.8 3.6-5.2 0-3.7-2.2-6.8-4.3-10.9Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
          <path d="M9.2 20.2a5.2 5.2 0 0 1-1.5-3.6c0-1.2.4-2.2 1.2-3.2-.1 2.1 1 3.2 2.1 4.1.4.4.7.9.8 1.5.2-.8.1-1.5-.2-2.2 1.4.8 2.1 2.1 2.1 3.5 0 .6-.1 1.1-.3 1.6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M4.5 5.5h5.2a2.3 2.3 0 0 1 2.3 2.3v11a2.3 2.3 0 0 0-2.3-2.3H4.5v-11ZM19.5 5.5h-5.2A2.3 2.3 0 0 0 12 7.8v11a2.3 2.3 0 0 1 2.3-2.3h5.2v-11Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="m8.3 12.1 2.4 2.4 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      );
    case "double-heart":
      return (
        <svg {...common}>
          <path d="M10.8 13.6S5.2 10.5 5.2 7.2a2.7 2.7 0 0 1 5.1-1.3l.7 1 .7-1a2.7 2.7 0 0 1 5.1 1.3c0 3.3-5.7 6.4-5.7 6.4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" transform="translate(-1.8 -1.5) scale(.8)" />
          <path d="M13.2 18.8S7.6 15.7 7.6 12.4a2.7 2.7 0 0 1 5.1-1.3l.7 1 .7-1a2.7 2.7 0 0 1 5.1 1.3c0 3.3-5.7 6.4-5.7 6.4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" transform="translate(2.4 2.4) scale(.8)" />
        </svg>
      );
    case "spark":
    case "fantasy":
      return (
        <svg {...common}>
          <path d="m12 3 1.5 5.4L19 10l-5.5 1.6L12 17l-1.5-5.4L5 10l5.5-1.6L12 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
          <path d="m18.5 15 .6 2.1 2.1.6-2.1.6-.6 2.1-.6-2.1-2.1-.6 2.1-.6.6-2.1Z" fill="currentColor" />
        </svg>
      );
    case "china":
      return (
        <svg {...common}>
          <rect height="16" rx="1.5" stroke="currentColor" strokeWidth="1.6" width="16" x="4" y="4" />
          <text fill="currentColor" fontFamily="serif" fontSize="11" fontWeight="600" textAnchor="middle" x="12" y="16.2">文</text>
        </svg>
      );
    case "isekai":
      return (
        <svg {...common}>
          <path d="M7.5 7.2A7 7 0 1 1 5.2 16M7.5 7.2V3.8M7.5 7.2H4.1M16.5 16.8A7 7 0 1 1 18.8 8M16.5 16.8v3.4M16.5 16.8h3.4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          <path d="m12 8 1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2L12 8Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      );
    case "romance-fantasy":
      return (
        <svg {...common}>
          <path d="M12 20s-7.5-4.4-7.5-10a3.7 3.7 0 0 1 6.7-2.2L12 9l.8-1.2a3.7 3.7 0 0 1 6.7 2.2c0 5.6-7.5 10-7.5 10Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" />
          <path d="m12 3 1 2.7L16 7l-3 1.3L12 11l-1-2.7L8 7l3-1.3L12 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
        </svg>
      );
    case "drama":
      return (
        <svg {...common}>
          <path d="M6.2 17.9c.8-4.7 4.1-7.8 8.6-7.8 1.5 0 2.3.3 3 .8M7.5 19.5c2.4.7 5.6.2 7.2-1.7 1-1.2 1.4-2.7 1.2-4.2M8.2 7.9a4.1 4.1 0 1 1 7.5 2.3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
          <path d="M12.2 7.3h.01M15.2 7.8h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
        </svg>
      );
    case "detective":
    case "mystery":
      return (
        <svg {...common}>
          <circle cx="10.7" cy="10.7" r="5.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="m15 15 4.3 4.3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
        </svg>
      );
    case "horror":
      return (
        <svg {...common}>
          <path d="M5.7 18.3V10a6.3 6.3 0 0 1 12.6 0v8.3l-2.1-1.7-2.1 1.7-2.1-1.7-2.1 1.7-2.1-1.7-2.1 1.7Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
          <path d="M9.3 10.2h.01M14.7 10.2h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
        </svg>
      );
    case "sci-fi":
      return (
        <svg {...common}>
          <path d="M7 21 15.2 8.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          <path d="m15.2 3.2 1.1 2.2 2.2 1.1-2.2 1.1-1.1 2.2-1.1-2.2-2.2-1.1 2.2-1.1 1.1-2.2Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
          <path d="M5 18.5c1.3.7 2.5.7 3.8 0M17.8 12.7l1.1 1.2 1.5.3-1.5.3-1.1 1.2-.3-1.2-1.2-.3 1.2-.3.3-1.2Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
        </svg>
      );
    case "life":
      return (
        <svg {...common}>
          <path d="M7 9h10v6.5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V9ZM7 11H5.5a2.5 2.5 0 0 0 0 5H7M17 11h1.5a2.5 2.5 0 0 1 0 5H17M9 5.5c1.5.1 2.2 1 2.2 2.5M12 5.5c1.5.1 2.2 1 2.2 2.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
    case "comedy":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8.5 10.2h.01M15.5 10.2h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
          <path d="M8.5 14c1.9 2 5.1 2 7 0" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
        </svg>
      );
    case "anime":
      return (
        <svg {...common}>
          <path d="m12 3 1.4 6.5L19 12l-5.6 2.5L12 21l-1.4-6.5L5 12l5.6-2.5L12 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
    case "game":
      return (
        <svg {...common}>
          <path d="M7.5 8.2h9a4.5 4.5 0 0 1 4.2 6.2l-1.2 3.1a2.1 2.1 0 0 1-3.6.6L14 15.7h-4l-1.9 2.4a2.1 2.1 0 0 1-3.6-.6l-1.2-3.1a4.5 4.5 0 0 1 4.2-6.2Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
          <path d="M7 10.7v4M5 12.7h4M16.5 12h.01M18.5 14h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
        </svg>
      );
    case "tv":
      return (
        <svg {...common}>
          <rect height="11" rx="1.5" stroke="currentColor" strokeWidth="1.7" width="16" x="4" y="6" />
          <path d="m9 3 3 3 3-3M9 17h6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 4.5a7.5 7.5 0 1 0 7.1 10M12 4.5l3.2 2.3M12 4.5l-.3 3.8M19.1 14.5l-3.6.8M19.1 14.5l-2.2-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      );
  }
}

export type CategoryFilterProps = {
  selected: string;
  onSelect?: (category: string) => void;
  onSelectGenres?: (categories: string[]) => void;
  selectedGenres?: string[];
  showMyCategory?: boolean;
  variant?: "categories" | "home" | "profile";
  stickyOffset?: "menu" | "read" | "page-banner";
  favoritesLabel?: string;
  openRequested?: boolean;
  onOpen?: () => void;
};

export function GenreIcon({ label, iconClassName, green = false }: { label: string; iconClassName?: string; green?: boolean }) {
  const category = genreCategories.find(item => item.label === label);
  return category ? <span className={green ? "shrink-0 text-arn-accent" : category.color}><CategoryIcon className={iconClassName} monochrome={green} type={category.icon} /></span> : null;
}

export default function CategoryFilter({ selected, onSelect, onSelectGenres, selectedGenres = [], showMyCategory = false, variant = "categories", stickyOffset = "menu", favoritesLabel, openRequested = false, onOpen }: CategoryFilterProps) {
  const isStandalone = variant === "profile" || Boolean(favoritesLabel);
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const ageVerificationTriggerRef = useRef<HTMLButtonElement>(null);
  const dialogTitleRef = useRef<HTMLHeadingElement>(null);
  const dialogTitleId = useId();
  const [isGenreMenuOpen, setIsGenreMenuOpen] = useState(false);
  const [draftGenres, setDraftGenres] = useState<string[]>([]);
  const [isAgeVerificationOpen, setIsAgeVerificationOpen] = useState(false);
  const isLimitReached = draftGenres.length >= maxSelectedGenres;
  const canApply = draftGenres.length > 0 || Boolean(favoritesLabel);

  const openGenreMenu = useCallback(() => {
    const initialGenres = !favoritesLabel && selectedGenres.length === 0 ? defaultGenreSelection : selectedGenres;
    setDraftGenres([...new Set(initialGenres)].filter((genre) => selectableGenreLabels.includes(genre)).slice(0, maxSelectedGenres));
    setIsAgeVerificationOpen(false);
    setIsGenreMenuOpen(true);
    onOpen?.();
  }, [favoritesLabel, selectedGenres, onOpen]);

  useEffect(() => {
    if (openRequested && !isGenreMenuOpen) openGenreMenu();
  }, [openGenreMenu, openRequested, isGenreMenuOpen]);

  useEffect(() => {
    if (!isGenreMenuOpen || variant === "home") return;
    const previousFocus = triggerRef.current ?? document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const items = Array.from(modalRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]') || []);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogTitleRef.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    document.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", handleKey); previousFocus?.focus(); };
  }, [isGenreMenuOpen, variant]);

  useEffect(() => {
    if (!isGenreMenuOpen || variant === "home") return;
    const focusTarget = isAgeVerificationOpen ? dialogTitleRef.current : ageVerificationTriggerRef.current;
    focusTarget?.focus();
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (isAgeVerificationOpen) setIsAgeVerificationOpen(false);
      else setIsGenreMenuOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isGenreMenuOpen, isAgeVerificationOpen, variant]);

  const visibleCategories: Category[] = variant === "home"
    ? homeCategories
    : showMyCategory
    ? [
        {
          label: "หมวดของฉัน",
          lines: ["หมวดของฉัน"],
          special: true,
          color: "text-[#45ee83]",
          icon: "heart",
        },
        ...categories,
      ]
    : categories;
  const pinnedCategories = visibleCategories.filter((category) => category.label === "หมวดของฉัน" || category.label === "ทั้งหมด");
  const orderedVisibleCategories = variant === "home"
    ? visibleCategories
    : [
        ...pinnedCategories,
        ...selectedGenres
          .filter((label) => selectableGenreLabels.includes(label))
          .map((label) => visibleCategories.find((category) => category.label === label) ?? genreCategories.find((category) => category.label === label))
          .filter((category): category is Category => {
            if (!category) return false;
            return !pinnedCategories.includes(category);
          }),
        ...visibleCategories.filter((category) => category.genreMenu),
      ];

  const toggleGenre = (category: Category) => {
    setDraftGenres((current) => (
      current.includes(category.label)
        ? current.filter((label) => label !== category.label)
        : current.length < maxSelectedGenres ? [...current, category.label] : current
    ));
  };

  const applyGenres = () => {
    if (!canApply) return;
    onSelectGenres?.(draftGenres);
    setIsGenreMenuOpen(false);
  };

  return (
    <section aria-label={variant === "home" ? "เลือกการสำรวจ" : "เลือกหมวดหมู่"} className={isStandalone ? "contents" : `${stickyOffset === "read" || stickyOffset === "page-banner" ? "top-[142px] mt-0" : "top-[82px] mt-3"} sticky z-40 mx-auto w-full max-w-[1400px] scroll-mt-[158px] bg-arn-canvas px-2 pb-[18px] pt-1 shadow-[0_8px_20px_rgba(0,0,0,.24)]`} id={isStandalone ? undefined : "category-filter"}>
      {isStandalone ? (
        <button
          aria-haspopup="dialog"
          className={favoritesLabel ? "ds-button-secondary min-h-11 shrink-0 gap-ds-1 px-ds-3 text-ds-meta font-medium text-arn-accent-soft xl:text-ds-body xl:font-medium" : "text-ds-meta text-arn-accent-soft hover:text-arn-text"}
          onClick={openGenreMenu}
          ref={triggerRef}
          type="button"
        >
          {favoritesLabel && <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faSliders} />}
          {favoritesLabel ?? "แก้ไข"}
        </button>
      ) : <div className={`flex w-full flex-nowrap gap-2 overflow-hidden ${variant === "home" ? "grid grid-cols-5" : ""}`}>
        {orderedVisibleCategories.map((category) => {
          const isSelected = selected === category.label;
          const buttonClass = variant === "home"
            ? [
                "group flex h-[72px] min-w-0 flex-1 items-center justify-center gap-3 rounded-[8px] border px-3 py-2 text-left transition",
                isSelected
                  ? "border-[#10d89a] bg-[linear-gradient(145deg,#0d3028,#10221d)] shadow-[0_0_12px_rgba(23,213,160,.18)]"
                  : "border-[#14332f] bg-[#101a18] hover:border-[#1b5a4c] hover:bg-[#12231f]",
              ].join(" ")
            : [
                "group flex h-[58px] min-w-0 flex-1 flex-row items-center justify-center gap-2 rounded-[7px] border px-2 py-2 transition",
                isSelected
                  ? "border-[#1cbd55] bg-[linear-gradient(145deg,#102d19,#102017)] shadow-[0_0_12px_rgba(23,213,100,.22)]"
                  : category.special
                  ? "border-white/[0.14] bg-[linear-gradient(145deg,#1a1f1c,#141817)] hover:border-white/25 hover:bg-[#1a1f1c]"
                  : "border-white/[0.08] bg-[#151817] hover:border-white/20 hover:bg-[#1a1f1c]",
                category.special && !isSelected ? "text-white/55" : category.color,
              ].join(" ");

          return (
            <button
              aria-label={"เลือกหมวด " + category.label}
              aria-pressed={isSelected}
              className={buttonClass}
              key={category.label}
              onClick={() => category.genreMenu ? openGenreMenu() : onSelect?.(category.label)}
              type="button"
            >
              {variant === "home" ? (
                <>
                  <span className={isSelected ? "text-[#20e99a]" : "text-white/80"}><CategoryIcon type={category.icon} /></span>
                  <span className="min-w-0 max-w-full whitespace-pre-line leading-tight">
                    <span className={`block truncate text-[14px] font-semibold ${isSelected ? "text-[#20e99a]" : "text-white/90"}`}>{category.lines?.[0] ?? category.label}</span>
                    <span className="mt-1 block truncate text-[10px] font-normal text-white/45">{category.lines?.[1]}</span>
                  </span>
                </>
              ) : (
                <>
                  <CategoryIcon type={category.icon} />
                  <span className="max-w-full whitespace-pre-line text-center text-[12px] font-medium leading-tight text-white/85 group-hover:text-white">
                    {category.lines ? category.lines.map((line) => <span className="block" key={line}>{line}</span>) : category.label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>}

      {isGenreMenuOpen && variant !== "home" && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-ds-3 backdrop-blur-sm md:p-ds-4">
          <div
            aria-labelledby={dialogTitleId}
            aria-modal="true"
            className="ds-section flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col border-arn-border-strong md:max-h-[calc(100dvh-2rem)]"
            ref={modalRef}
            role="dialog"
          >
            <header className="flex shrink-0 items-start justify-between gap-ds-3 border-b border-arn-border px-ds-4 py-ds-3 md:px-ds-5">
              <div>
                {isAgeVerificationOpen && (
                  <span className="mb-ds-3 inline-flex h-11 w-11 items-center justify-center rounded-ds-md bg-arn-accent/10 text-arn-accent-soft">
                    <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={faShieldHalved} />
                  </span>
                )}
                <h2 className="text-ds-h2" id={dialogTitleId} ref={dialogTitleRef} tabIndex={-1}>{isAgeVerificationOpen ? "ยืนยันอายุของคุณ" : "จัดการหมวด"}</h2>
                <p className="mt-ds-1 text-ds-body-sm text-arn-muted">
                  {isAgeVerificationOpen ? "ยืนยันว่าคุณมีอายุ 18 ปีขึ้นไปเพื่อเปิดหมวดสำหรับผู้ใหญ่" : `เลือกหมวดที่ชื่นชอบได้สูงสุด ${maxSelectedGenres} หมวด`}
                </p>
              </div>
              {!isAgeVerificationOpen && (
                <button aria-label="ปิดหน้าต่างจัดการหมวด" className="ds-button-secondary min-h-11 min-w-11 shrink-0" onClick={() => setIsGenreMenuOpen(false)} type="button">
                  <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faXmark} />
                </button>
              )}
            </header>

            {isAgeVerificationOpen ? (
              <div className="min-h-0 overflow-y-auto px-ds-4 py-ds-3 md:px-ds-5" key="age-verification">
                <AgeVerificationMockup />
              </div>
            ) : (
              <div className="min-h-0 overflow-y-auto px-ds-4 py-ds-3 md:px-ds-5" key="genre-list">
                <div className="mb-ds-3 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
                  <div className="flex flex-wrap items-center justify-between gap-ds-2">
                    <p className="text-ds-body-sm text-arn-muted">หมวด 18+ ต้องยืนยันอายุด้วยบัตรประชาชน</p>
                    <button aria-haspopup="dialog" className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm" onClick={() => setIsAgeVerificationOpen(true)} ref={ageVerificationTriggerRef} type="button">
                      <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faIdCard} />
                      ยืนยันอายุ
                    </button>
                  </div>
                </div>
                <ul aria-label="หมวดที่ชื่นชอบ" className="grid gap-ds-2 sm:grid-cols-2">
                  {genreOptions.map((category) => {
                    const isPicked = draftGenres.includes(category.label);
                    const isLocked = isAgeRestrictedGenre(category.label);

                    return (
                      <li key={category.label} className="min-w-0">
                        <button
                          aria-pressed={isPicked}
                          className={`flex min-h-12 w-full items-center gap-ds-2 rounded-ds-md border px-ds-3 py-ds-2 text-left text-ds-body-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent disabled:cursor-not-allowed disabled:border-arn-border disabled:text-arn-subtle ${isPicked ? "border-arn-accent bg-arn-surface-soft text-arn-accent-soft" : "border-arn-border bg-arn-surface text-arn-text enabled:hover:border-arn-border-strong"}`}
                          disabled={isLocked || (isLimitReached && !isPicked)}
                          onClick={() => toggleGenre(category)}
                          type="button"
                        >
                          <span className={category.color}><CategoryIcon className="h-5 w-5" type={category.icon} /></span>
                          <span className="min-w-0 flex-1 font-medium">{category.label}</span>
                          {isLocked && (
                            <span className="inline-flex shrink-0 items-center gap-ds-1 text-ds-meta text-arn-muted">
                              <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faLock} />
                              18+
                            </span>
                          )}
                          {isPicked && <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0" icon={faCheck} />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <footer className={isAgeVerificationOpen ? "flex shrink-0 justify-center px-ds-4 pb-ds-2" : "flex shrink-0 flex-wrap items-center justify-between gap-ds-2 border-t border-arn-border px-ds-4 py-ds-3 md:px-ds-5"}>
              {isAgeVerificationOpen ? (
                <button className="ds-focus min-h-11 rounded-ds-sm px-ds-3 text-ds-body-sm text-arn-muted hover:text-arn-text" onClick={() => setIsAgeVerificationOpen(false)} type="button">ไว้ภายหลัง</button>
              ) : (
                <>
                  <p aria-live="polite" className="text-ds-body-sm text-arn-muted">เลือกแล้ว {draftGenres.length}/{maxSelectedGenres} หมวด</p>
                  <div className="ml-auto flex gap-ds-2">
                    <button className="ds-button-secondary min-h-11 px-ds-3" onClick={() => setIsGenreMenuOpen(false)} type="button">ยกเลิก</button>
                    <button className="ds-button-primary min-h-11 px-ds-3 disabled:cursor-not-allowed disabled:opacity-50" disabled={!canApply} onClick={applyGenres} type="button">ใช้หมวดที่เลือก</button>
                  </div>
                </>
              )}
            </footer>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}

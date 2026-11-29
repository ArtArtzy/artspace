import type { ReadModeId } from "@/components/ReadSubMenu";
import type { CategoryBook } from "@/data/categoryBooks";

type BookTitleKind = { mode?: ReadModeId; format?: CategoryBook["format"] };

export function getBookTitleIconLabel({ mode, format }: BookTitleKind) {
  return [mode === "fanfic" ? "แฟนฟิค" : mode === "cartoon" ? "การ์ตูน" : "", format === "chat" ? "แบบแชท" : ""].filter(Boolean).join(" · ");
}

export default function BookTitleIcons({ mode, format }: BookTitleKind) {
  const isCartoon = mode === "cartoon";
  return <>
    {(isCartoon || mode === "fanfic") && (
      <svg aria-hidden="true" data-book-mode={mode} className={`mr-ds-1 inline-block h-4 w-4 align-middle ${isCartoon ? "text-section-cartoon" : "text-section-fanfic"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d={isCartoon ? "M15 8.7a4.4 4.4 0 1 0 0 6.6" : "M15 7.8h-5.5v8.4m0-4.2H14"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
    {format === "chat" && (
      <svg aria-hidden="true" data-book-format="chat" className="mr-ds-1 inline-block h-4 w-4 align-middle text-arn-accent-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4.5" y="2" width="15" height="20" rx="2.5" />
        <path d="M8 7h8v5.5h-4l-3 2v-2H8zM11 18h2" />
      </svg>
    )}
  </>;
}

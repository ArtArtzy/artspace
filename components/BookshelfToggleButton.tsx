"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { bookshelfEntryKey, readBookshelf, setBookshelfSaved, subscribeBookshelf, type BookshelfEntry } from "@/data/bookshelf";

type BookshelfToggleButtonProps = BookshelfEntry & {
  className: string;
  icon?: ReactNode;
  iconOnly?: boolean;
};

export default function BookshelfToggleButton({ title, mode, className, icon, iconOnly = false }: BookshelfToggleButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const key = bookshelfEntryKey({ title, mode });

  useEffect(() => {
    const syncSavedState = () => setIsSaved(readBookshelf().some(entry => bookshelfEntryKey(entry) === key));
    syncSavedState();
    return subscribeBookshelf(syncSavedState);
  }, [key]);

  const action = isSaved ? "เอาออกจากชั้นหนังสือ" : "เพิ่มเข้าชั้นหนังสือ";

  return (
    <button
      aria-label={iconOnly ? `${action}: ${title}` : action}
      aria-pressed={isSaved}
      className={`${className} ${isSaved ? "!border-[#ff8d62] !bg-[#3a2118]/95 !text-[#ffd0bd] shadow-[0_8px_28px_rgba(255,111,70,.28)] hover:!border-[#ffb08f] hover:!bg-[#552b20]" : ""}`}
      data-bookshelf-state={isSaved ? "saved" : "empty"}
      onClick={() => setBookshelfSaved({ title, mode }, !isSaved)}
      title={action}
      type="button"
    >
      {icon}
      {!iconOnly && action}
    </button>
  );
}

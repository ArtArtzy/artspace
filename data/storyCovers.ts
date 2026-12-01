import type { ReadModeId } from "@/components/ReadSubMenu";
import type { CategoryBook } from "@/data/categoryBooks";
import coverAssignments from "@/data/story-cover-assignments.json";

const storyCovers: Record<string, string | undefined> = coverAssignments;

export function getCatalogBookTitle(book: Pick<CategoryBook, "title" | "category">) {
  return book.title
    .replace(new RegExp(`^${book.category} · `), "")
    .replace(new RegExp(`^แฟนฟิค${book.category}: `), "")
    .replace(new RegExp(`^การ์ตูน${book.category}: `), "")
    .replace(/\s·\s(?:บทพิเศษ|ฤดูใหม่|ความทรงจำอีกด้าน|หลังวันนั้น)$/, "");
}

export function getCatalogBookMode(book: Pick<CategoryBook, "title" | "mode">): ReadModeId {
  if (book.mode) return book.mode;
  if (book.title.startsWith("การ์ตูน")) return "cartoon";
  if (book.title.startsWith("แฟนฟิค") || /\([^()]+\)\s*$/.test(book.title))
    return "fanfic";
  return "novel";
}

export function getCatalogBookKey(book: Pick<CategoryBook, "title" | "category" | "mode">) {
  return `${getCatalogBookMode(book)}:${getCatalogBookTitle(book)}`;
}

export const swipeBookLimit = 20;

export function selectSwipeBooks<Book extends CategoryBook>(books: readonly Book[]) {
  const covers = new Set<string>();
  const titles = new Set<string>();
  const selected: Book[] = [];
  for (const book of books) {
    const key = getCatalogBookKey(book);
    if (titles.has(key) || covers.has(book.image)) continue;
    titles.add(key);
    covers.add(book.image);
    selected.push(book);
    if (selected.length === swipeBookLimit) break;
  }
  return selected;
}

export function withStoryCover(book: CategoryBook): CategoryBook {
  const image = storyCovers[getCatalogBookKey(book)];
  return image ? { ...book, image } : book;
}

export function withWriterProjectCover<T extends { title: string; cover: string }>(project: T) {
  const cover = storyCovers[`writer-preview:${project.title}`];
  return cover ? { ...project, cover } : project;
}

export function withReviewedStoryCover<T extends { title: string; image: string }>(review: T) {
  const image = storyCovers[`review-preview:${review.title}`];
  return image ? { ...review, image } : review;
}

export function getPreviewStoryCover(title: string) {
  return storyCovers[`writer-preview:${title}`] ?? storyCovers[`review-preview:${title}`];
}

import { readSkyComicPage } from "@/data/writer-sky-chapters";

export type WriterComicPage = { src: string; width: number; height: number; caption?: string; alt?: string };

export const maxWriterComicPages = 30;
const maxWriterComicCaptionLength = 300;

export function readWriterComicPages(value: unknown): WriterComicPage[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.slice(0, maxWriterComicPages).flatMap((entry: unknown) => {
    if (!entry || typeof entry !== "object") return [];
    const { src, width, height, caption } = entry as Partial<WriterComicPage>;
    if (typeof src !== "string") return [];
    const cleanCaption = typeof caption === "string" ? caption.trim().slice(0, maxWriterComicCaptionLength) || undefined : undefined;
    const skyPage = readSkyComicPage(src, cleanCaption);
    if (skyPage) return [skyPage];
    if (!/^data:image\/(?:webp|png|jpeg);base64,[a-z\d+/]+=*$/i.test(src)) return [];
    if (typeof width !== "number" || typeof height !== "number" || !Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || width > 1920 || height < 1 || height > 1920) return [];
    return [{ src, width, height, caption: cleanCaption }];
  });
}

import { getChatVoiceSource } from "@/data/writer-chat";
import { hasWriterIntroduction, readWriterSynopsis } from "@/data/writer-synopsis";
import { maxReaderBioLength, type ReaderBio, type ReaderBioImage } from "@/data/reader-preferences";

export const rainCinemaPhoto: ReaderBioImage = { src: "/images/photographs-rain/cinema-in-the-rain.webp", width: 1000, height: 750, alt: "ภาพฟิล์มหน้าโรงหนังริมแม่น้ำในคืนฝนตก" };
export const rainCassette = "/audio/photographs-rain/rain-cassette.wav";
export const maxWriterProseBlocks = 60;
export const writerProseKinds = { text: "ข้อความ", postcard: "โปสการ์ด", letter: "จดหมาย", audio: "เครื่องอัดเสียง", photo: "ภาพถ่าย" } as const;

type ProseItem = { id: string };
export type WriterProseBlock = ProseItem & (
  | { kind: "text"; document: ReaderBio }
  | { kind: "postcard"; title: string; message: string; image?: ReaderBioImage }
  | { kind: "letter"; title: string; message: string }
  | { kind: "audio"; title: string; src: string; transcript: string }
  | { kind: "photo"; title: string; image?: ReaderBioImage }
);

export function isWriterProseBlockReady(block: WriterProseBlock) {
  switch (block.kind) {
    case "text": return block.document.text.length <= maxReaderBioLength && hasWriterIntroduction(block.document);
    case "postcard":
    case "letter": return Boolean(block.title.trim() && block.message.trim());
    case "audio": return Boolean(block.title.trim() && block.src);
    case "photo": return Boolean(block.image);
  }
}

function readProseImage(value: unknown) {
  if (!value || typeof value !== "object") return undefined;
  const { src, width, height, alt } = value as Partial<ReaderBioImage>;
  if (src === rainCinemaPhoto.src) return rainCinemaPhoto;
  if (typeof src !== "string" || !/^data:image\/(?:webp|png|jpeg);base64,[a-z\d+/]+=*$/i.test(src) ||
    typeof width !== "number" || typeof height !== "number" || !Number.isInteger(width) || !Number.isInteger(height) ||
    width < 1 || height < 1 || width > 960 || height > 960) return undefined;
  return { src, width, height, alt: typeof alt === "string" ? alt.trim().slice(0, 160) : undefined };
}

export function readWriterProseBlocks(value: unknown): WriterProseBlock[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const ids = new Set<string>();
  return value.slice(0, maxWriterProseBlocks).flatMap((item: unknown): WriterProseBlock[] => {
    if (!item || typeof item !== "object" || !("id" in item) || typeof item.id !== "string" || !item.id || ids.has(item.id)) return [];
    const block = item as WriterProseBlock;
    const id = item.id;
    ids.add(id);
    if (block.kind === "text") {
      const document = readWriterSynopsis(block.document);
      if (!document) return [];
      const parsed = { id, kind: "text", document } as const;
      return isWriterProseBlockReady(parsed) ? [parsed] : [];
    }
    const title = typeof block.title === "string" ? block.title.trim().slice(0, 120) : "";
    if (block.kind === "photo") {
      const image = readProseImage(block.image);
      return image ? [{ id, kind: "photo", title, image }] : [];
    }
    if (block.kind === "audio") {
      const src = block.src === rainCassette ? rainCassette : getChatVoiceSource(block.src);
      const transcript = typeof block.transcript === "string" ? block.transcript.trim().slice(0, 2000) : "";
      return title && src ? [{ id, kind: "audio", title, src, transcript }] : [];
    }
    if (block.kind !== "letter" && block.kind !== "postcard") return [];
    const message = typeof block.message === "string" ? block.message.trim().slice(0, 4000) : "";
    if (!title || !message) return [];
    return block.kind === "postcard" ? [{ id, kind: "postcard", title, message, image: readProseImage(block.image) }]
      : [{ id, kind: "letter", title, message }];
  });
}

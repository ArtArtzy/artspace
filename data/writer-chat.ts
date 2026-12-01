export type WriterChatImage = { src: string; width: number; height: number };
export type WriterChatImageKind = "photo" | "sticker";
export const writerChatLocationStyles = {
  city: "ย่านเมือง", riverside: "ริมน้ำ", park: "สวน", grayscale: "ขาวดำ",
  seaside: "ชายทะเล", mountain: "ภูเขา", village: "หมู่บ้าน", nightMarket: "ตลาดกลางคืน",
} as const;
export type WriterChatLocationStyle = keyof typeof writerChatLocationStyles;
export type WriterChatLocation = { kind: "location"; name: string; style: WriterChatLocationStyle };
export type WriterChatVoice = { kind: "voice"; src: string };
export type WriterChatYouTube = { kind: "youtube"; url: string };
export type WriterChatExtraMedia = WriterChatLocation | WriterChatVoice | WriterChatYouTube;
type WriterChatMedia = { kind: WriterChatImageKind; image?: WriterChatImage } | WriterChatExtraMedia;
export type WriterChatMediaKind = WriterChatMedia["kind"];
export type WriterChatMessage = {
  speaker: string;
  text: string;
  media?: WriterChatMedia;
};

export const writerChatThemes = {
  mint: "มิ้นต์",
  cream: "ครีม",
  night: "กลางคืน",
} as const;
export type WriterChatTheme = keyof typeof writerChatThemes;
export const defaultWriterChatTheme: WriterChatTheme = "mint";

export function readWriterChatTheme(value: unknown): WriterChatTheme | undefined {
  return typeof value === "string" && Object.hasOwn(writerChatThemes, value) ? value as WriterChatTheme : undefined;
}

export function readWriterChatViewer(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() || undefined : undefined;
}

export const writerChatImageLimit = 240_000;
export const writerChatVoiceByteLimit = 512 * 1024;
export const writerChatVoiceTypes = {
  webm: "audio/webm", ogg: "audio/ogg", opus: "audio/ogg", mp3: "audio/mpeg", m4a: "audio/mp4",
  mp4: "audio/mp4", wav: "audio/wav", aac: "audio/aac",
} as const;
export const lemonChatPhoto = { src: "/images/writer-chat/lemon-limeade.webp", width: 640, height: 640 };
export const lemonChatVoice = "/audio/writer-chat/lemon-projector-note.wav";
const legacyLemonChatVoice = "/audio/writer-chat/lemon-canal-note.wav";
export const lemonChatSticker = { src: "/images/writer-chat/lemon-thumbs-up.webp", width: 256, height: 256 };
export const lemonChatStickerDescription = "เลมอนยิ้มชูนิ้วโป้ง";

const lemonStickerLabels = {
  hello: "สวัสดี", giggle: "ขำจัง", heart: "ส่งใจ", goodbye: "บ๊ายบาย",
  crying: "ร้องไห้", angry: "โกรธแล้ว", surprised: "ตกใจ", confused: "สงสัย",
  applause: "ปรบมือ", party: "ฉลอง", sleeping: "ฝันดี", shy: "เขินจัง",
  thanks: "ขอบคุณ", cheering: "ดีใจ", tired: "เหนื่อยจัง", lemonade: "จิบน้ำมะนาว",
};

const commonStickerLabels = {
  hello: "สวัสดี", giggle: "ขำจัง", heart: "ส่งใจ", sleeping: "ฝันดี",
  surprised: "ตกใจ", crying: "ร้องไห้", thanks: "ขอบคุณ", cheering: "ดีใจ",
};

function stickerImages(collectionId: string, labels: Record<string, string>): { label: string; image: WriterChatImage }[] {
  return Object.entries(labels).map(([name, label]) => ({
    label,
    image: { src: `/images/writer-chat/stickers/${collectionId}-${name}.webp`, width: 256, height: 256 },
  }));
}

export const writerChatStickerCollections = [
  { id: "lemon", label: "เลมอน", stickers: [{ label: "ชอบเลย", image: lemonChatSticker }, ...stickerImages("lemon", lemonStickerLabels)] },
  { id: "cat", label: "แมวส้ม", stickers: stickerImages("cat", { ...commonStickerLabels, shy: "เขินจัง" }) },
  { id: "frog", label: "กบน้อย", stickers: stickerImages("frog", { ...commonStickerLabels, umbrella: "ฝนตกแล้ว" }) },
  { id: "cloud", label: "เมฆอารมณ์ดี", stickers: stickerImages("cloud", { ...commonStickerLabels, shy: "เขินจัง" }) },
  { id: "space", label: "นักบินอวกาศ", stickers: stickerImages("space", { ...commonStickerLabels, rocket: "ไปกันเลย" }) },
];

const writerChatStickersBySource = new Map(writerChatStickerCollections.flatMap(({ id, label, stickers }) =>
  stickers.map((sticker) => [sticker.image.src, { ...sticker, collectionId: id, collectionLabel: label }] as const)));

export function getWriterChatSticker(src: unknown) {
  return typeof src === "string" ? writerChatStickersBySource.get(src) : undefined;
}

function readChatImage(value: unknown, kind: WriterChatImageKind): WriterChatImage | undefined {
  if (!value || typeof value !== "object" || !("src" in value) || !("width" in value) || !("height" in value)) return undefined;
  const { src, width, height } = value;
  if (kind === "photo" && src === lemonChatPhoto.src) return lemonChatPhoto;
  const sticker = kind === "sticker" ? getWriterChatSticker(src) : undefined;
  if (sticker) return sticker.image;
  if (typeof src !== "string" || src.length > writerChatImageLimit || !/^data:image\/(?:webp|png|jpeg);base64,[a-z\d+/]+=*$/i.test(src)) return undefined;
  if (typeof width !== "number" || typeof height !== "number" || !Number.isInteger(width) || !Number.isInteger(height)
    || width < 1 || height < 1 || width > 960 || height > 960) return undefined;
  return { src, width, height };
}

export function getChatYouTubeId(value: string) {
  if (value.length > 2048) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return undefined;
    const path = url.pathname.split("/");
    const youtube = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(url.hostname);
    const embed = ["youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname);
    let id: string | null | undefined;
    if (url.hostname === "youtu.be") id = path[1];
    else if (youtube && url.pathname === "/watch") id = url.searchParams.get("v");
    else if ((youtube && ["shorts", "live", "embed"].includes(path[1])) || (embed && path[1] === "embed")) id = path[2];
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

export function getChatVoiceSource(value: unknown) {
  if (value === lemonChatVoice || value === legacyLemonChatVoice) return value;
  if (typeof value !== "string" || value.length > Math.ceil(writerChatVoiceByteLimit / 3) * 4 + 32) return undefined;
  return /^data:audio\/(?:webm|ogg|mpeg|mp4|wav|aac);base64,[a-z\d+/]+=*$/i.test(value) ? value : undefined;
}

function readWriterChatMedia(value: unknown): WriterChatMedia | undefined {
  if (!value || typeof value !== "object" || !("kind" in value)) return undefined;
  if ((value.kind === "photo" || value.kind === "sticker") && "image" in value) {
    const image = readChatImage(value.image, value.kind);
    return image ? { kind: value.kind, image } : undefined;
  }
  if (value.kind === "location" && "name" in value && "style" in value
    && typeof value.name === "string" && value.name.trim() && value.name.length <= 100
    && typeof value.style === "string" && Object.hasOwn(writerChatLocationStyles, value.style)) {
    return { kind: "location", name: value.name.trim(), style: value.style as WriterChatLocationStyle };
  }
  if (value.kind === "voice" && "src" in value) {
    const src = getChatVoiceSource(value.src);
    return src ? { kind: "voice", src } : undefined;
  }
  if (value.kind === "youtube" && "url" in value && typeof value.url === "string") {
    const id = getChatYouTubeId(value.url);
    return id ? { kind: "youtube", url: `https://www.youtube.com/watch?v=${id}` } : undefined;
  }
  return undefined;
}

export function readWriterChatMessages(value: unknown): WriterChatMessage[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.flatMap((candidate: unknown): WriterChatMessage[] => {
    if (!candidate || typeof candidate !== "object" || !("speaker" in candidate) || !("text" in candidate)) return [];
    if (typeof candidate.speaker !== "string" || typeof candidate.text !== "string") return [];
    const message = { speaker: candidate.speaker.trim(), text: candidate.text };
    if (!("media" in candidate) || candidate.media === undefined) return message.text.trim() ? [message] : [];
    const media = message.speaker ? readWriterChatMedia(candidate.media) : undefined;
    return media ? [{ ...message, media }] : [];
  });
}

export function isWriterChatMessageReady({ speaker, text, media }: WriterChatMessage) {
  return media ? Boolean(speaker.trim() && readWriterChatMedia(media)) : Boolean(text.trim());
}

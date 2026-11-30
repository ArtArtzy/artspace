export type WriterChatImage = { src: string; width: number; height: number };
export type WriterChatImageKind = "photo" | "sticker";
export const writerChatMapStyles = { city: "ย่านเมือง", riverside: "ริมน้ำ", park: "สวน", grayscale: "ขาวดำ" } as const;
export type WriterChatMapStyle = keyof typeof writerChatMapStyles;
export type WriterChatLocation = { kind: "location"; name: string; style: WriterChatMapStyle; mapUrl: string };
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

export const writerChatImageLimit = 240_000;
export const writerChatVoiceByteLimit = 512 * 1024;
export const writerChatVoiceTypes = {
  webm: "audio/webm", ogg: "audio/ogg", opus: "audio/ogg", mp3: "audio/mpeg", m4a: "audio/mp4",
  mp4: "audio/mp4", wav: "audio/wav", aac: "audio/aac",
} as const;
export const lemonChatPhoto = { src: "/images/writer-chat/lemon-limeade.webp", width: 640, height: 640 };
export const lemonChatSticker = { src: "/images/writer-chat/lemon-thumbs-up.webp", width: 256, height: 256 };
export const lemonChatStickerDescription = "เลมอนยิ้มชูนิ้วโป้ง";

function readChatImage(value: unknown, kind: WriterChatImageKind): WriterChatImage | undefined {
  if (!value || typeof value !== "object" || !("src" in value) || !("width" in value) || !("height" in value)) return undefined;
  const { src, width, height } = value;
  const sample = kind === "photo" ? lemonChatPhoto : lemonChatSticker;
  if (src === sample.src) return sample;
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

export function getChatMapUrl(value: string) {
  if (value.length > 2048) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port) return undefined;
    if (url.hostname === "maps.app.goo.gl" && /^\/[\w-]+\/?$/.test(url.pathname)) return url.href;
    const mapsPath = /^\/maps(?:\/|$)/.test(url.pathname);
    if (url.hostname === "maps.google.com" && (url.pathname === "/" || mapsPath)) return url.href;
    if (["google.com", "www.google.com"].includes(url.hostname) && mapsPath) return url.href;
    return undefined;
  } catch {
    return undefined;
  }
}

export function getChatVoiceSource(value: unknown) {
  if (typeof value !== "string" || value.length > Math.ceil(writerChatVoiceByteLimit / 3) * 4 + 32) return undefined;
  return /^data:audio\/(?:webm|ogg|mpeg|mp4|wav|aac);base64,[a-z\d+/]+=*$/i.test(value) ? value : undefined;
}

function readWriterChatMedia(value: unknown): WriterChatMedia | undefined {
  if (!value || typeof value !== "object" || !("kind" in value)) return undefined;
  if ((value.kind === "photo" || value.kind === "sticker") && "image" in value) {
    const image = readChatImage(value.image, value.kind);
    return image ? { kind: value.kind, image } : undefined;
  }
  if (value.kind === "location" && "name" in value && "style" in value && "mapUrl" in value
    && typeof value.name === "string" && value.name.trim() && value.name.length <= 100
    && typeof value.style === "string" && Object.hasOwn(writerChatMapStyles, value.style) && typeof value.mapUrl === "string") {
    const mapUrl = value.mapUrl.trim() ? getChatMapUrl(value.mapUrl) : "";
    return mapUrl === undefined ? undefined : { kind: "location", name: value.name.trim(), style: value.style as WriterChatMapStyle, mapUrl };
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

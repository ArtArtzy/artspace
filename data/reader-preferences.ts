export const readerSetupPendingKey = "arnspace-reader-setup-pending";
export const readerSetupHiddenKey = "arnspace-reader-setup-hidden";
export const readerDisplayNameKey = "arnspace-reader-display-name";
export const readerAccountName = "gg-74201693519339";
export const selectedGenresStorageKey = "arnspace-selected-genres";
export const manageFavoriteGenresParam = "manage-genres";
export const maxReaderDisplayNameLength = 60;
export const maxReaderBioLength = 10_000;
export const maxReaderBioImages = 4;
export const maxImageCaptionLength = 160;
export const maxSelectedGenres = 10;
const readerBioKey = "arnspace-reader-bio";
const readerBioContentKey = "arnspace-reader-bio-content";

export type ReaderBioImage = { src: string; width: number; height: number; alt?: string; caption?: string };
export type ReaderBio = { text: string; images: ReaderBioImage[]; markup?: string };
export const richTextFaces = ["Prompt", "Noto Sans Thai", "Noto Serif Thai"] as const;

const bioTags = new Set(["p", "div", "br", "b", "strong", "i", "em", "u", "span", "h3", "h4", "ul", "ol", "li"]);
const ignoredBioTags = new Set(["script", "style", "iframe", "object", "svg", "math", "template"]);

function escapeBio(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function bioTextMarkup(text: string) {
  return text ? text.split("\n\n").map(part => `<p>${escapeBio(part).replaceAll("\n", "<br>")}</p>`).join("") : "";
}

function imageSlot(index: number) {
  return `<span data-bio-image="${index}"></span>`;
}

export function readRichTextLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function cleanReaderBioMarkup(root: Node, imageIndex: (index: number) => number, rich = false) {
  function clean(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) return escapeBio(node.textContent ?? "");
    if (!(node instanceof HTMLElement)) return "";
    const tag = node.localName;
    if ((tag === "img" || tag === "span") && node.hasAttribute("data-bio-image")) {
      const value = node.getAttribute("data-bio-image") ?? "";
      const index = /^\d+$/.test(value) ? imageIndex(Number(value)) : -1;
      return index < 0 ? "" : imageSlot(index);
    }
    if (ignoredBioTags.has(tag)) return "";
    const children = Array.from(node.childNodes, clean).join("");
    if (rich && tag === "a") {
      const href = readRichTextLink(node.getAttribute("href") ?? "");
      return href ? `<a href="${escapeBio(href)}" target="_blank" rel="noopener noreferrer">${children}</a>` : children;
    }
    if (rich && tag === "font") {
      const size = node.getAttribute("size") ?? "";
      const color = node.getAttribute("color") ?? "";
      const face = richTextFaces.find((name) => name === node.getAttribute("face"));
      const attributes = [/^[2-6]$/.test(size) ? ` size="${size}"` : "", /^#[\da-f]{6}$/i.test(color) ? ` color="${color}"` : "", face ? ` face="${face}"` : ""].join("");
      return attributes ? `<font${attributes}>${children}</font>` : children;
    }
    if (rich && tag === "blockquote") return `<blockquote>${children}</blockquote>`;
    if (!bioTags.has(tag)) return children;
    const alignment = node.style.textAlign || node.getAttribute("align") || "";
    const attributes = rich && /^(p|div|h3|h4|li)$/.test(tag) && /^(left|center|right)$/.test(alignment) ? ` style="text-align:${alignment}"` : "";
    return tag === "br" ? "<br>" : `<${tag}${attributes}>${children}</${tag}>`;
  }
  return Array.from(root.childNodes, clean).join("");
}

export function readerBioImageHtml(image: ReaderBioImage, index: number, editable: boolean, defaultImageAlt: string, withCaption = false) {
  const slot = `data-bio-image="${index}"`;
  const attributes = `src="${escapeBio(image.src)}" alt="${escapeBio(image.alt ?? defaultImageAlt)}" width="${image.width}" height="${image.height}"`;
  if (!withCaption) return `<img ${slot} ${attributes} ${editable ? 'contenteditable="false" draggable="false"' : 'loading="lazy"'}>`;

  const caption = image.caption?.trim() ?? "";
  return `<span ${slot} data-captioned-image ${editable ? 'contenteditable="false" tabindex="0" role="button" aria-label="แก้ไขคำบรรยายภาพ"' : 'role="figure"'}><img ${attributes} ${editable ? 'draggable="false"' : 'loading="lazy"'}><span data-image-caption ${caption ? "" : "hidden"}>${escapeBio(caption)}</span></span>`;
}

export function readerBioHtml(bio: ReaderBio, editable = false, defaultImageAlt = "รูปประกอบแนะนำตัว", withImageCaptions = false) {
  const markup = bio.markup ?? bioTextMarkup(bio.text) + bio.images.map((_, index) => imageSlot(index)).join("");
  return markup.replace(/<span data-bio-image="(\d+)"><\/span>/g, (_, index: string) => {
    const image = bio.images[Number(index)];
    if (!image) return "";
    return readerBioImageHtml(image, Number(index), editable, defaultImageAlt, withImageCaptions);
  });
}

const sampleReaderBioImage: ReaderBioImage = {
  src: "/images/community/community-hero-reading-room.webp",
  width: 1536,
  height: 512,
  alt: "กลุ่มนักอ่านกำลังคุยกันรอบโต๊ะหนังสือในห้องสมุด",
};

export const sampleReaderBio: ReaderBio = {
  text: [
    "สวัสดีครับ ผมอาร์ต 📚 ชอบอ่านแฟนตาซี ลึกลับ แล้วก็เรื่องชีวิตประจำวันแบบที่อ่านจบแล้วอยากโทรหาเพื่อนสักคน ปกติผมอ่านก่อนนอนทีละบท แต่ถ้าเรื่องกำลังสนุกก็มักจะเลยไปอีกสามบทครับ",
    "เวลาว่างผมเขียนเรื่องสั้นเกี่ยวกับความสัมพันธ์และสถานที่ที่คนเราผูกพัน ชอบจดบทสนทนาหรือรายละเอียดเล็ก ๆ ที่เจอระหว่างวันไว้ เผื่อวันหนึ่งจะได้หยิบมาใช้ในเรื่องที่กำลังเขียน ✍️",
    "ชอบคุยเรื่องหนังสือที่อ่านจบแล้วมองตัวละครต่างกันคนละแบบ ถ้ามีเรื่องไหนที่อยากชวนคุยหรือแนะนำ ทักมาได้เลยครับ 🌿",
  ].join("\n\n"),
  images: [sampleReaderBioImage],
};

const [sampleOpening, ...sampleBody] = sampleReaderBio.text.split("\n\n");
sampleReaderBio.markup = bioTextMarkup(sampleOpening) + imageSlot(0) + bioTextMarkup(sampleBody.join("\n\n"));

const ageRestrictedGenres = new Set([
  "รักผู้ใหญ่",
  "วายห้องลับ",
  "ยูริห้องลับ",
  "เรทผู้ใหญ่",
  "โรแมนติกผู้ใหญ่",
  "อนิเมะผู้ใหญ่",
]);

export function isAgeRestrictedGenre(genre: string) {
  return ageRestrictedGenres.has(genre);
}

export function readStoredGenres(): string[] | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(selectedGenresStorageKey) ?? "null");
    return Array.isArray(value)
      ? [...new Set(value.filter((genre): genre is string => typeof genre === "string"))]
      : null;
  } catch {
    return null;
  }
}

export function saveReaderGenres(genres: string[]) {
  try {
    window.localStorage.setItem(selectedGenresStorageKey, JSON.stringify(genres));
  } catch {
    // The current page can still display the new selection.
  }
}

export function readReaderDisplayName() {
  try {
    return window.localStorage.getItem(readerDisplayNameKey)?.trim().slice(0, maxReaderDisplayNameLength) || null;
  } catch {
    return null;
  }
}

export function readReaderBio(): ReaderBio | null {
  try {
    const content = window.localStorage.getItem(readerBioContentKey);
    if (content) {
      const saved = JSON.parse(content) as Partial<ReaderBio> | null;
      if (typeof saved?.text === "string") {
        const images = Array.isArray(saved.images) ? saved.images.filter(image =>
          typeof image?.src === "string" && (image.src === sampleReaderBioImage.src || /^data:image\/(webp|png|jpeg);base64,/.test(image.src))
            && (image.alt === undefined || typeof image.alt === "string")
            && Number.isFinite(image.width) && image.width > 0 && Number.isFinite(image.height) && image.height > 0,
        ).slice(0, maxReaderBioImages) : [];
        let markup: string | undefined;
        if (typeof saved.markup === "string" && saved.markup.length <= maxReaderBioLength * 12) {
          const template = document.createElement("template");
          template.innerHTML = saved.markup;
          markup = cleanReaderBioMarkup(template.content, index => images[index] ? index : -1);
        } else if (saved.text === sampleReaderBio.text && images.length === 1 && images[0].src === sampleReaderBioImage.src) {
          markup = sampleReaderBio.markup;
        }
        return { text: saved.text.slice(0, maxReaderBioLength), images, markup };
      }
    }
  } catch {
    // Older profiles can still use their saved plain-text introduction.
  }
  try {
    const text = window.localStorage.getItem(readerBioKey);
    return text === null ? null : { text: text.slice(0, maxReaderBioLength), images: [] };
  } catch {
    return null;
  }
}

export function saveReaderBio(bio: ReaderBio) {
  window.localStorage.setItem(readerBioContentKey, JSON.stringify(bio));
}

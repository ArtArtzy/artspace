import { cleanReaderBioMarkup, maxImageCaptionLength, maxReaderBioImages, maxReaderBioLength, type ReaderBio, type ReaderBioImage } from "@/data/reader-preferences";

export function writerIntroductionDocument(value: string | ReaderBio | undefined): ReaderBio {
  return typeof value === "object" ? value : { text: value ?? "", images: [] };
}

export function hasWriterIntroduction(value: ReaderBio) {
  return Boolean(value.text.trim() || value.images.length);
}

export function readWriterSynopsis(value: unknown): ReaderBio | undefined {
  if (typeof value === "string") return { text: value, images: [] };
  if (!value || typeof value !== "object") return undefined;
  const documentValue = value as Partial<ReaderBio>;
  if (typeof documentValue.text !== "string") return undefined;

  const original = Array.isArray(documentValue.images) ? documentValue.images : [];
  const images: ReaderBioImage[] = [];
  let markup: string | undefined;
  if (typeof documentValue.markup === "string" && documentValue.markup.length <= maxReaderBioLength * 12) {
    const template = document.createElement("template");
    template.innerHTML = documentValue.markup;
    markup = cleanReaderBioMarkup(template.content, index => {
      const image = original[index];
      if (images.length >= maxReaderBioImages || !image || typeof image.src !== "string"
        || !/^data:image\/(?:webp|png|jpeg);base64,[a-z\d+/]+=*$/i.test(image.src)
        || !Number.isInteger(image.width) || image.width < 1 || image.width > 960
        || !Number.isInteger(image.height) || image.height < 1 || image.height > 960) return -1;
      const caption = typeof image.caption === "string" ? image.caption.trim().slice(0, maxImageCaptionLength) : undefined;
      return images.push({ src: image.src, width: image.width, height: image.height, caption: caption || undefined }) - 1;
    }, true);
  }
  return { text: documentValue.text, images, markup };
}

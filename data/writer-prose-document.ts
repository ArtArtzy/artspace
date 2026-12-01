import { cleanReaderBioMarkup, maxReaderBioImages, readerBioHtml, type ReaderBio, type ReaderBioImage } from "@/data/reader-preferences";
import { writerProseKinds, type WriterProseBlock } from "@/data/writer-prose";

export type WriterProseInsert = Exclude<WriterProseBlock, { kind: "text" }>;

export function proseInsertLabel(block: WriterProseInsert) {
  const kind = writerProseKinds[block.kind];
  return block.title ? `${kind} · ${block.title}` : kind;
}

export function proseInsertMarkup(index: number, label: string) {
  const text = label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<span data-prose-insert="${index}" contenteditable="false" role="button" tabindex="0">${text}</span>`;
}

export function joinProseDocument(blocks: readonly WriterProseBlock[]) {
  const images: ReaderBioImage[] = [];
  const inserts: WriterProseInsert[] = [];
  const text: string[] = [];
  const html = blocks.map((block) => {
    if (block.kind !== "text") {
      const index = inserts.push(block) - 1;
      return proseInsertMarkup(index, proseInsertLabel(block));
    }
    const offset = images.length;
    images.push(...block.document.images);
    text.push(block.document.text);
    return readerBioHtml(block.document, true, "ภาพประกอบเนื้อเรื่อง", true)
      .replace(/data-bio-image="(\d+)"/g, (_, index: string) => `data-bio-image="${offset + Number(index)}"`);
  }).join("");
  return { html, inserts, bio: { text: text.join("\n\n"), images } satisfies ReaderBio };
}

export function splitProseDocument(root: HTMLDivElement, images: readonly ReaderBioImage[], inserts: readonly WriterProseInsert[]) {
  const blocks: WriterProseBlock[] = [];
  const range = document.createRange();
  range.setStart(root, 0);
  let imageCount = 0;
  const usedInserts = new Set<number>();

  function appendText() {
    let fragment: Node = range.cloneContents();
    for (let ancestor: Node | null = range.commonAncestorContainer; ancestor && ancestor !== root; ancestor = ancestor.parentNode) {
      if (!(ancestor instanceof Element)) continue;
      const wrapper = ancestor.cloneNode(false);
      wrapper.appendChild(fragment);
      fragment = wrapper;
    }
    const holder = document.createElement("div");
    holder.append(fragment);
    const nextImages: ReaderBioImage[] = [];
    const markup = cleanReaderBioMarkup(holder, (index) => images[index] ? nextImages.push(images[index]) - 1 : -1, true);
    holder.querySelectorAll("[data-image-caption]").forEach((caption) => caption.remove());
    const text = holder.textContent?.trim() ?? "";
    if (!text && !nextImages.length) return;
    blocks.push({ id: `prose-text-${blocks.length}`, kind: "text", document: { text, markup, images: nextImages } });
  }

  for (const node of root.querySelectorAll<HTMLElement>("[data-prose-insert], [data-bio-image]")) {
    if (node.dataset.proseInsert === undefined) {
      if (++imageCount <= maxReaderBioImages) continue;
      range.setEndBefore(node);
      appendText();
      range.setStartBefore(node);
      imageCount = 1;
      continue;
    }
    range.setEndBefore(node);
    appendText();
    const index = Number(node.dataset.proseInsert);
    if (inserts[index] && !usedInserts.has(index)) {
      blocks.push(inserts[index]);
      usedInserts.add(index);
    }
    range.setStartAfter(node);
    imageCount = 0;
  }
  range.setEnd(root, root.childNodes.length);
  appendText();
  return blocks;
}

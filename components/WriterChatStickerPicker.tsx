import Image from "next/image";
import { useState } from "react";
import { getWriterChatSticker, writerChatStickerCollections, type WriterChatImage } from "@/data/writer-chat";

export default function WriterChatStickerPicker({ image, onSelect }: {
  image?: WriterChatImage;
  onSelect: (image: WriterChatImage) => void;
}) {
  const selected = getWriterChatSticker(image?.src);
  const [collection, setCollection] = useState(() =>
    writerChatStickerCollections.find(({ id }) => id === selected?.collectionId) ?? writerChatStickerCollections[0]);

  return (
    <div className="grid min-w-0 gap-ds-2">
      <span className="text-ds-body-sm font-medium">คอลเลกชันสติ๊กเกอร์</span>
      <div role="group" aria-label="คอลเลกชันสติ๊กเกอร์" className="flex flex-wrap gap-ds-2">
        {writerChatStickerCollections.map((item) => (
          <button key={item.id} type="button" aria-pressed={collection.id === item.id} onClick={() => setCollection(item)}
            className="ds-button-secondary min-h-11 rounded-full px-ds-3 text-ds-meta aria-pressed:border-arn-accent aria-pressed:bg-arn-raised aria-pressed:text-arn-accent-soft">
            {item.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label={`สติ๊กเกอร์ชุด${collection.label}`} className="grid min-w-0 grid-cols-3 gap-ds-2 sm:grid-cols-5 lg:grid-cols-6">
        {collection.stickers.map(({ label, image: stickerImage }) => (
          <button key={stickerImage.src} type="button" aria-pressed={image?.src === stickerImage.src}
            className="ds-focus grid min-w-0 place-items-center gap-ds-1 rounded-ds-md border border-arn-border bg-arn-soft p-ds-2 text-center text-ds-caption text-arn-muted transition-colors hover:border-arn-border-strong aria-pressed:border-arn-accent aria-pressed:bg-arn-raised aria-pressed:text-arn-accent-soft"
            onClick={() => onSelect(stickerImage)}>
            <Image {...stickerImage} alt="" className="size-12 object-contain sm:size-14" unoptimized />
            <span className="min-w-0 break-words">{label}</span>
          </button>
        ))}
      </div>
      {selected && <p className="text-ds-meta text-arn-muted" role="status">เลือกแล้ว {selected.collectionLabel} · {selected.label}</p>}
    </div>
  );
}

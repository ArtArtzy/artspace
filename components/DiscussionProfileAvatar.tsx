import Image from "next/image";
import Link from "next/link";
import { writerSlug } from "@/components/writerData";
import { getCommentAvatar } from "@/data/commentAvatars";
import { getWriterAccount } from "@/data/writerAccounts";

export default function DiscussionProfileAvatar({ author, avatar, size = 36, localAuthor = false }: {
  author: string;
  avatar?: string;
  size?: number;
  localAuthor?: boolean;
}) {
  const image = getCommentAvatar(author, avatar);
  const writer = localAuthor ? undefined : getWriterAccount(author);
  const pen = writer?.penNames.find(name => writerSlug(name) === writerSlug(author));
  const readerParams = new URLSearchParams({ name: author });
  if (localAuthor) readerParams.set("local", "1");
  if (!image.startsWith("data:")) readerParams.set("avatar", image);
  const href = writer
    ? `/writers/${encodeURIComponent(writer.slug)}${pen ? `?pen=${encodeURIComponent(writerSlug(pen))}` : ""}`
    : `/readers?${readerParams}`;

  return (
    <Link aria-label={`ดูโปรไฟล์ ${author}`} className="ds-focus block shrink-0 self-start rounded-full hover:ring-2 hover:ring-arn-accent" href={href}>
      <Image alt="" className="aspect-square rounded-full border border-arn-border bg-arn-surface-soft object-cover" height={size} sizes={`${size}px`} src={image} unoptimized={image.startsWith("data:")} width={size} />
    </Link>
  );
}

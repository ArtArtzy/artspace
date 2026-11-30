import type { Metadata } from "next";
import MessageInbox from "@/components/MessageInbox";
import { getCommentAvatar } from "@/data/commentAvatars";
import { readerAccountName } from "@/data/reader-preferences";
import { getWriterPortfolio } from "@/data/writerPortfolio";

export const metadata: Metadata = { title: "กล่องข้อความ | ARN SPACE" };

export default async function MessagesPage({ searchParams }: PageProps<"/messages">) {
  const { thread, writer, reader, pen, avatar } = await searchParams;
  const readerRecipient = reader === readerAccountName;
  const readerName = typeof reader === "string" && reader.trim() && !readerRecipient ? reader : undefined;
  const portfolio = !readerRecipient && !readerName && typeof writer === "string" ? getWriterPortfolio(writer) : undefined;
  const contact = pen === undefined ? portfolio?.readerAccount : portfolio?.penNames.find(name => name.slug === pen);
  const recipient = readerName
    ? { id: `reader-${readerName.normalize("NFC")}`, name: readerName, avatar: getCommentAvatar(readerName, typeof avatar === "string" && avatar.startsWith("/images/") ? avatar : undefined) }
    : contact && { id: `writer-${contact.slug}`, name: contact.name, avatar: contact.image };
  const initialThreadId = !readerRecipient && !readerName && pen === undefined && typeof thread === "string" ? thread : undefined;
  return <MessageInbox initialThreadId={initialThreadId} key={readerRecipient ? `reader-${readerAccountName}` : recipient?.id ?? initialThreadId} readerRecipient={readerRecipient} recipient={recipient} />;
}

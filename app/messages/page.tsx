import type { Metadata } from "next";
import MessageInbox from "@/components/MessageInbox";
import { readerAccountName } from "@/data/reader-preferences";
import { getWriterPortfolio } from "@/data/writerPortfolio";

export const metadata: Metadata = { title: "กล่องข้อความ | ARN SPACE" };

export default async function MessagesPage({ searchParams }: PageProps<"/messages">) {
  const { thread, writer, reader, pen } = await searchParams;
  const readerRecipient = reader === readerAccountName;
  const portfolio = !readerRecipient && typeof writer === "string" ? getWriterPortfolio(writer) : undefined;
  const contact = pen === undefined ? portfolio?.readerAccount : portfolio?.penNames.find(name => name.slug === pen);
  const recipient = contact && { slug: contact.slug, name: contact.name, avatar: contact.image };
  const initialThreadId = !readerRecipient && pen === undefined && typeof thread === "string" ? thread : undefined;
  return <MessageInbox initialThreadId={initialThreadId} key={readerRecipient ? `reader:${readerAccountName}` : recipient?.slug ?? initialThreadId} readerRecipient={readerRecipient} recipient={recipient} />;
}

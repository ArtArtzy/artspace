import { notFound, redirect } from "next/navigation";
import { notifications } from "@/data/notifications";

export default async function NotificationRedirectPage({ params }: PageProps<"/notifications/[id]">) {
  const { id } = await params;
  const item = notifications.find(item => item.id === id);
  if (!item) notFound();
  redirect(item.href);
}

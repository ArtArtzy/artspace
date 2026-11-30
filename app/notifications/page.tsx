import type { Metadata } from "next";
import { faBell } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import { NotificationsList } from "@/components/NotificationList";

export const metadata: Metadata = { title: "การแจ้งเตือน | ARN SPACE", robots: { index: false } };

export default function NotificationsPage() {
  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <CompactPageHeader backHref="/" backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="การแจ้งเตือน" title="ทั้งหมด" sticky />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-ds-4 px-ds-4 py-ds-6 md:px-ds-6 md:py-ds-10">
        <h1 className="flex items-center gap-ds-3 text-ds-h2 md:text-ds-h1">
          <FontAwesomeIcon aria-hidden="true" className="h-6 w-6 text-arn-accent" icon={faBell} />
          การแจ้งเตือน
        </h1>
        <NotificationsList />
      </main>
      <Footer responsive />
    </div>
  );
}

import type { Metadata } from "next";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import AccountSettings from "./AccountSettings";

const title = "ตั้งค่าบัญชี";

export const metadata: Metadata = { title: `${title} | ARN SPACE` };

export default function AccountSettingsPage() {
  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <CompactPageHeader backHref="/" backLabel="กลับหน้าหลัก" brandHref="/" context="โปรไฟล์ของฉัน" title={title} />
      <main aria-labelledby="account-settings-title" className="mx-auto w-full max-w-5xl flex-1 px-ds-4 pb-ds-12 pt-ds-6 md:px-ds-6 md:pt-ds-8">
        <header className="mb-ds-5 flex items-center gap-ds-3 md:mb-ds-6">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-ds-lg bg-arn-raised text-arn-accent">
            <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={faGear} />
          </span>
          <div>
            <h1 className="text-ds-h2 md:text-ds-h1" id="account-settings-title">{title}</h1>
            <p className="mt-ds-1 text-ds-body-sm text-arn-muted">จัดการข้อมูลบัญชี ความปลอดภัย และการแจ้งเตือนของคุณ</p>
          </div>
        </header>
        <AccountSettings />
      </main>
      <Footer responsive />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "@/app/login/Login.module.css";

export default function DocumentHeader({
  home = "/",
  tagline = "บัญชีเดียว ทุกเรื่องราว",
}: {
  home?: string;
  tagline?: string;
}) {
  const router = useRouter();

  return (
    <header className={`${styles.topbar} w-full shrink-0`}>
      <Link href={home} className={`${styles.wordmark} ds-focus`} aria-label="ARN หน้าหลัก">
        ARN<span>{tagline}</span>
      </Link>
      <button type="button" onClick={() => router.back()} className={`${styles.back} ds-focus cursor-pointer`}>
        <span aria-hidden="true">←</span> ย้อนกลับ
      </button>
    </header>
  );
}

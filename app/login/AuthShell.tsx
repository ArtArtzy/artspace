"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import DocumentHeader from "@/components/DocumentHeader";
import UnbuiltPageGuard from "@/components/UnbuiltPageGuard";
import styles from "./Login.module.css";

export default function AuthShell({ home, children, contentClassName = "", hideArtOnMobile = false }: { home: string; children: ReactNode; contentClassName?: string; hideArtOnMobile?: boolean }) {
  return <UnbuiltPageGuard><div className={`login-page ${styles.page}`}>
    <DocumentHeader home={home} />
    <main className={styles.main}>
      <section className={`${styles.art} ${hideArtOnMobile ? "max-md:hidden" : ""}`} aria-label="โลกแห่งเรื่องราวของ ARN">
        <Image src="/images/arn-auth-story-world.webp" alt="โลกเล็ก ๆ บนหนังสือที่เปิดอยู่ เชื่อมห้องสมุด ธรรมชาติ และผู้คนเข้าด้วยกัน" fill preload={!hideArtOnMobile} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 42vw, 50vw" />
        <div className={styles.artShade} />
        <div className={styles.artCopy}><p className={styles.eyebrow}>READ. CONNECT. BELONG.</p><h2>ทุกเรื่องราว<br />เริ่มต้นที่การเชื่อมต่อ</h2><p>ค้นพบหนังสือที่ใช่ พบผู้คนที่ชอบ<br />และแบ่งปันเรื่องราวในแบบของคุณ</p><div className={styles.brands}>ARN Book <span aria-hidden="true">＋</span> ARN Space</div></div>
      </section>
      <section className={styles.formSide} aria-labelledby="auth-title">
        <div className={`${styles.formWrap} ${contentClassName}`}>
          {children}
        </div>
      </section>
    </main>
  </div></UnbuiltPageGuard>;
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { faArrowLeft, faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./CompactPageHeader.module.css";

type CompactPageHeaderProps = {
  backHref: string;
  backLabel: string;
  browserBack?: boolean;
  mobileBack?: { label: string; onClick: () => void };
  context: string;
  title: string;
  brandHref?: string;
  sticky?: boolean;
};

export default function CompactPageHeader({ backHref, backLabel, browserBack = false, mobileBack, context, title, brandHref = backHref, sticky = false }: CompactPageHeaderProps) {
  const router = useRouter();
  const navigateBack: ComponentProps<typeof Link>["onNavigate"] = (event) => {
    const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
    if (!(navigation?.canGoBack ?? window.history.length > 1)) return;
    event.preventDefault();
    router.back();
  };

  return (
    <header className={`${styles.topbar}${sticky ? " sticky top-0 z-50" : ""}`}>
      <Link href={backHref} className={mobileBack ? `${styles.back} ${styles.desktopBack}` : styles.back} aria-label={backLabel} onNavigate={browserBack ? navigateBack : undefined}>
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
      </Link>
      {mobileBack && (
        <button aria-label={mobileBack.label} className={`${styles.back} ${styles.mobileBack}`} onClick={mobileBack.onClick} type="button">
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
        </button>
      )}
      <Link href={brandHref} className={styles.brand}>
        <Image src="/images/arnspace-logo.webp" alt="ARN SPACE" width={166} height={56} priority />
      </Link>
      <span className={styles.divider} aria-hidden="true" />
      <span className={styles.context}>
        <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" /> {context}
      </span>
      <span className={styles.title}>{title}</span>
    </header>
  );
}

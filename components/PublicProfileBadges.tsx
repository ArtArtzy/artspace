import { faAward } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { useId } from "react";
import type { ProfileBadge } from "@/data/profileBadges";
import styles from "./ReaderProfile.module.css";

export default function PublicProfileBadges({ badges }: { badges: readonly ProfileBadge[] }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="ds-card space-y-ds-3 p-ds-4">
      <h2 className="flex items-center gap-ds-2 text-ds-h3" id={titleId}><FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faAward} /> Badge ที่ได้รับ</h2>
      {badges.length > 0 ? (
        <ul className={styles.badgeGrid}>
          {badges.map(({ name, image, icon, accent }) => (
            <li className={`min-w-0 ${styles.badgeCard}`} key={name}>
              <span className={`${styles.badgeArt} ${styles[accent] ?? "text-arn-accent-soft"}`}>
                {image ? <Image alt="" className={styles.badgeImage} height={144} src={image} width={144} /> : <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={icon} />}
                <span className={styles.badgeSeal}><FontAwesomeIcon aria-hidden="true" icon={faAward} /></span>
              </span>
              <span className={styles.badgeName}>{name}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-ds-body-sm text-arn-muted">ยังไม่ได้รับ Badge</p>}
    </section>
  );
}

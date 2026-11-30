'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward, faBookOpen, faCalendarDays, faCheck, faChevronRight, faLock, faMessage } from '@fortawesome/free-solid-svg-icons';
import CompactPageHeader from '@/components/CompactPageHeader';
import Footer from '@/components/Footer';
import styles from './BadgeCollection.module.css';
import { profileBadges as badges } from '@/data/profileBadges';

export default function BadgeCollection({ initialBadge = 'นักวิจารณ์ดาวรุ่ง' }: { initialBadge?: string }) {
  const [status, setStatus] = useState<'ทั้งหมด' | 'ได้รับแล้ว' | 'ยังไม่ปลดล็อก'>('ทั้งหมด');
  const [selected, setSelected] = useState(initialBadge);
  const total = badges.length;
  const unlocked = badges.filter((badge) => badge.earned).length;
  const activeBadges = useMemo(() => badges.filter((badge) => {
    return status === 'ทั้งหมด' || (status === 'ได้รับแล้ว' ? badge.earned : !badge.earned);
  }), [status]);
  const selectedBadge = activeBadges.find((badge) => badge.name === selected) ?? activeBadges[0];
  const detailPanel = useRef<HTMLElement>(null);
  const lastBadgeButton = useRef<HTMLButtonElement>(null);

  return (
    <div className={`ds-page-shell ${styles.page}`}>
      <CompactPageHeader backHref="/profile" backLabel="กลับไปโปรไฟล์ของฉัน" brandHref="/" context="โปรไฟล์ของฉัน" title="Badge ของฉัน" />
      <main className={styles.container}>
        <nav aria-label="เส้นทางนำทาง" className={styles.breadcrumb}>
          <Link href="/">หน้าหลัก</Link><FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
          <Link href="/profile">โปรไฟล์ของฉัน</Link><FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
          <span aria-current="page">Badge ของฉัน</span>
        </nav>

        <section className={`ds-card ${styles.hero}`}>
          <Image src="/images/badges/badge-collection-hero.webp" alt="" fill priority sizes="(max-width: 1400px) 100vw, 1400px" className={styles.heroImage} />
          <div className={styles.heroShade} />
          <div className={styles.heroCopy}>
            <div className={styles.heroHeading}><FontAwesomeIcon icon={faAward} /><div><h1>Badge ของฉัน</h1><p>สะสม Badge จากการอ่าน รีวิว และมีส่วนร่วมในชุมชน ArnSpace<br className="hidden sm:block" /> ทุก Badge คืออีกหนึ่งเรื่องราวของการเดินทางในโลกนิยาย</p></div></div>
            <div className={styles.overallProgress}><span><strong>ปลดล็อกแล้ว {unlocked}</strong> / {total}</span><progress value={unlocked} max={total} aria-label={`ปลดล็อกแล้ว ${unlocked} จาก ${total} Badge`} /><b>{Math.round(unlocked / total * 100)}%</b></div>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}><FontAwesomeIcon icon={faCheck} /><strong>{unlocked}</strong><span>ได้รับแล้ว</span></div>
            <div className={styles.heroStat}><FontAwesomeIcon icon={faLock} /><strong>{total - unlocked}</strong><span>ยังไม่ปลดล็อก</span></div>
          </div>
        </section>

        <div className={styles.collectionLayout}>
          <section className={styles.collection} aria-label="รายการ Badge" id="badge-list">
            <div className={styles.filters}>
              <div className={styles.statusFilters} role="group" aria-label="กรองตามสถานะ">
                {(['ทั้งหมด', 'ได้รับแล้ว', 'ยังไม่ปลดล็อก'] as const).map((item) => <button key={item} type="button" aria-pressed={status === item} className={status === item ? styles.filterActive : ''} onClick={() => setStatus(item)}>{item} <span>({item === 'ทั้งหมด' ? total : item === 'ได้รับแล้ว' ? unlocked : total - unlocked})</span></button>)}
              </div>
            </div>
            <div className={styles.badgeGrid}>
              {activeBadges.map((badge) => <button type="button" key={badge.name} aria-pressed={selectedBadge?.name === badge.name} className={`${styles.badgeCard} ${selectedBadge?.name === badge.name ? styles.badgeSelected : ''}`} onClick={event => {
                setSelected(badge.name);
                if (window.matchMedia('(width < 1024px)').matches) {
                  lastBadgeButton.current = event.currentTarget;
                  requestAnimationFrame(() => {
                    detailPanel.current?.focus({ preventScroll: true });
                    detailPanel.current?.scrollIntoView({ block: 'start' });
                  });
                }
              }}>
                <span className={`${styles.badgeArt} ${styles[badge.accent]} ${!badge.earned ? styles.badgeLocked : ''}`}>
                  {badge.image ? <Image src={badge.image} alt="" width={112} height={112} sizes="112px" /> : <FontAwesomeIcon icon={badge.icon} />}
                  <span className={styles.miniSeal}><FontAwesomeIcon icon={badge.earned ? faAward : faLock} /></span>
                </span>
                <strong>{badge.name}</strong>
                {badge.earned ? <><span className={styles.earnedTag}><FontAwesomeIcon icon={faCheck} />ได้รับแล้ว</span><time>{badge.date}</time></> : <><progress max={badge.total} value={badge.current} aria-label={`ความคืบหน้า ${badge.name}`} /><span className={styles.badgeProgress}>{badge.current} / {badge.total} {badge.unit}</span></>}
              </button>)}
            </div>
            {!activeBadges.length && <p className={styles.emptyState}>ไม่พบ Badge ในตัวกรองนี้</p>}
          </section>

          <aside className={`ds-card scroll-mt-4 ${styles.detailPanel}`} id="badge-details" aria-label="รายละเอียด Badge" aria-live="polite" ref={detailPanel} tabIndex={-1}>
            {selectedBadge ? <>
              <div className={styles.detailArt}>
                {selectedBadge.image ? <Image src={selectedBadge.image} alt="" width={184} height={184} /> : <FontAwesomeIcon icon={selectedBadge.icon} />}
                <span className={styles.detailSeal}><FontAwesomeIcon icon={selectedBadge.earned ? faAward : faLock} /></span>
              </div>
              <h2>{selectedBadge.name}</h2>
              <span className={`${styles.detailStatus} ${selectedBadge.earned ? styles.detailEarned : ''}`}><FontAwesomeIcon icon={selectedBadge.earned ? faCheck : faLock} />{selectedBadge.earned ? 'ได้รับแล้ว' : 'ยังไม่ปลดล็อก'}</span>
              <div className={styles.detailSection}><h3><FontAwesomeIcon icon={faBookOpen} />เรื่องราวของ Badge</h3><p>{selectedBadge.description}</p></div>
              <div className={styles.detailSection}><h3><FontAwesomeIcon icon={faMessage} />เงื่อนไขการได้รับ</h3><p>{selectedBadge.requirement} {selectedBadge.total} {selectedBadge.unit}</p></div>
              <div className={styles.detailSection}><h3><FontAwesomeIcon icon={selectedBadge.earned ? faCheck : faLock} />สถานะ</h3>{selectedBadge.earned ? <p className={styles.detailDate}><FontAwesomeIcon icon={faCalendarDays} />วันที่ได้รับ: {selectedBadge.date}</p> : <><p>{selectedBadge.current} / {selectedBadge.total} {selectedBadge.unit}</p><progress max={selectedBadge.total} value={selectedBadge.current} /><p>เหลืออีก <strong>{selectedBadge.total - selectedBadge.current} {selectedBadge.unit}</strong> เพื่อปลดล็อก Badge นี้</p></>}</div>
              <Link href="/profile" className={styles.backProfile}>กลับไปหน้าโปรไฟล์<FontAwesomeIcon icon={faChevronRight} /></Link>
              <Link className={`ds-button-secondary ${styles.backToBadges}`} href="#badge-list" onClick={event => {
                const trigger = lastBadgeButton.current;
                if (!trigger?.isConnected) return;
                event.preventDefault();
                trigger.focus({ preventScroll: true });
                trigger.scrollIntoView({ block: 'center' });
              }}>กลับไปรายการ Badge</Link>
            </> : <div className={styles.emptyDetail}><FontAwesomeIcon icon={faAward} /><h2>เลือก Badge เพื่อดูรายละเอียด</h2><p>แตะ Badge ในรายการเพื่อดูเงื่อนไขและความคืบหน้า</p></div>}
          </aside>
        </div>
      </main>
      <Footer responsive />
    </div>
  );
}

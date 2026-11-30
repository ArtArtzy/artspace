'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookOpen, faUsers, faStar, faPen, faEye, faChevronRight, faCheck, faAward, faLock, faCrown, faHeart, faRainbow, faCalendarDays, faCamera } from '@fortawesome/free-solid-svg-icons';
import CompactPageHeader from '@/components/CompactPageHeader';
import Footer from '@/components/Footer';
import CategoryFilter, { defaultGenreSelection, selectableGenreLabels } from '@/components/CategoryFilter';
import ProfileBioEditor, { ProfileBioContent } from '@/components/ProfileBioEditor';
import ProfileContacts from '@/components/ProfileContacts';
import UnbuiltPageGuard from '@/components/UnbuiltPageGuard';
import usePostingIdentity from '@/components/usePostingIdentity';
import { readManagedPreviewProjects, readWriterDrafts, subscribeWriterDrafts, type WriterDraft } from '@/data/writer-drafts';
import { previewWriterProjects, type WriterPreviewProject } from '@/data/writer-projects';
import styles from './ReaderProfile.module.css';
import ProfilePenNames from './ProfilePenNames';
import ProfileWrittenWorks from './ProfileWrittenWorks';
import { prepareProfilePhoto, saveReaderIdentityDetails } from '@/data/reader-profile';
import { messagesHref } from '@/data/reader-messages';
import PublicProfileActions from '@/components/PublicProfileActions';
import { manageFavoriteGenresParam, maxReaderBioLength, maxReaderDisplayNameLength, maxSelectedGenres, readReaderBio, readStoredGenres, readerAccountName, sampleReaderBio, saveReaderBio, saveReaderGenres, selectedGenresStorageKey } from '@/data/reader-preferences';
import { getWriterFollowedAt, isWriterFollowed, subscribeWriterFollows } from '@/data/writer-follows';
import type { FollowingWriter } from '@/data/writerPortfolio';

const badges = [
  { name: 'นักวิจารณ์ดาวรุ่ง', image: '/images/badges/rising-reviewer-cute-v2.webp', icon: faStar, tone: 'gold', earned: true, detail: 'ได้รับแล้ว · 12 ต.ค. 2026', progress: 100 },
  { name: 'นักอ่านตัวยง', image: '/images/badges/avid-reader-cute-v2.webp', icon: faBookOpen, tone: 'pink', earned: true, detail: 'ได้รับแล้ว · 3 ต.ค. 2026', progress: 100 },
  { name: 'Y are U so CUTE', image: '/images/badges/cute-reader-cute-v2.webp', icon: faRainbow, tone: 'violet', earned: true, detail: 'ได้รับแล้ว · 28 ก.ย. 2026', progress: 100 },
  { name: 'นักสะสมเรื่องโปรด', image: '/images/badges/favorite-collector-cute-v2.webp', icon: faHeart, tone: 'locked', earned: false, detail: '12 / 20 เรื่อง', progress: 60 },
  { name: 'นักอ่านทุกแนว', image: '/images/badges/all-genres-cute-v2.webp', icon: faUsers, tone: 'locked', earned: false, detail: '6 / 10 แนว', progress: 60 },
  { name: 'นักวิจารณ์คุณภาพ', image: '/images/badges/quality-reviewer-cute-v2.webp', icon: faCrown, tone: 'locked', earned: false, detail: '4 / 10 รีวิว', progress: 40 },
];
const sampleGenres = defaultGenreSelection.slice(0, 3);
const profilePreviewCount = 4;
const achievementDetails: Record<string, { image: string; heading: string; paragraphs: string[]; requirement: string; target: string; date?: string; progress?: { current: number; total: number; unit: string } }> = {
  'นักวิจารณ์ดาวรุ่ง': {
    image: '/images/badges/rising-reviewer-cute-v2.webp',
    heading: 'ทุกความคิดเห็นมีคุณค่า',
    paragraphs: [
      'เรื่องราวดี ๆ ไม่ควรจบลงแค่หน้าสุดท้าย เพราะทุกรีวิวของคุณอาจเป็นจุดเริ่มต้นที่ทำให้ใครอีกคนได้ค้นพบเรื่องโปรดเรื่องใหม่',
      'คุณกำลังเติบโตเป็นนักวิจารณ์ที่ช่วยให้เรื่องราวดี ๆ ถูกค้นพบมากขึ้น',
    ],
    requirement: 'เขียนรีวิวครบ', target: '10 เรื่อง', date: '12 ต.ค. 2026',
  },
  'นักอ่านตัวยง': {
    image: '/images/badges/avid-reader-cute-v2.webp',
    heading: 'หนึ่งหน้ากระดาษ หนึ่งการเดินทาง',
    paragraphs: [
      'บางคนออกเดินทางเพื่อค้นพบโลกกว้าง แต่คุณเลือกเดินทางผ่านตัวอักษร ทุกตอนที่อ่านคืออีกหนึ่งประสบการณ์ อีกหนึ่งความรู้สึก และอีกหนึ่งโลกที่คุณได้สัมผัส',
      'เพราะสำหรับคุณ คำว่า “อีกตอนเดียว” ไม่เคยมีอยู่จริง!',
    ],
    requirement: 'อ่านนิยายครบ', target: '50 ตอน', date: '3 ต.ค. 2026',
  },
  'Y are U so CUTE': {
    image: '/images/badges/cute-reader-cute-v2.webp',
    heading: 'ความน่ารักส่งต่อกันได้!',
    paragraphs: [
      'รอยยิ้มเล็ก ๆ ระหว่างอ่าน หัวใจที่เต้นแรงไปกับตัวละคร และความสุขที่อยากส่งต่อให้คนเขียน',
      'คุณคือหนึ่งในนักอ่านที่เติมความสดใสให้ ArnSpace เพราะทุกหัวใจที่คุณมอบให้ คือกำลังใจที่ทำให้เรื่องราวยังคงเดินหน้าต่อไป',
    ],
    requirement: 'กดหัวใจให้เรื่องที่ชอบครบ', target: '10 เรื่อง', date: '28 ก.ย. 2026',
  },
  'นักสะสมเรื่องโปรด': {
    image: '/images/badges/favorite-collector-cute-v2.webp',
    heading: 'บางเรื่องอ่านจบ แต่ไม่เคยจางหาย',
    paragraphs: [
      'มีเรื่องราวมากมายที่ผ่านเข้ามาในชีวิต แต่จะมีสักกี่เรื่องที่เราอยากเก็บเอาไว้ใกล้ตัวเสมอ?',
      'ชั้นหนังสือของคุณกำลังกลายเป็นบ้านหลังเล็ก ๆ ของตัวละครและเรื่องราวที่คุณรัก อีกเพียงไม่กี่เรื่อง คอลเลกชันนี้ก็จะสมบูรณ์ขึ้นอีกขั้น',
    ],
    requirement: 'เพิ่มเรื่องลงรายการเรื่องโปรดครบ', target: '20 เรื่อง',
    progress: { current: 12, total: 20, unit: 'เรื่อง' },
  },
  'นักอ่านทุกแนว': {
    image: '/images/badges/all-genres-cute-v2.webp',
    heading: 'โลกของเรื่องเล่าไม่มีขอบเขต',
    paragraphs: [
      'จากดินแดนเวทมนตร์สู่คดีปริศนา จากความรักแสนหวานสู่การผจญภัยที่คาดไม่ถึง',
      'คุณพร้อมเปิดประตูสู่เรื่องราวทุกรูปแบบ เพราะบางครั้งเรื่องที่เราไม่เคยคิดจะอ่าน อาจกลายเป็นเรื่องที่เรารักที่สุดก็ได้',
    ],
    requirement: 'อ่านเรื่องจากหมวดหมู่ที่แตกต่างกันครบ', target: '10 แนว',
    progress: { current: 6, total: 10, unit: 'แนว' },
  },
  'นักวิจารณ์คุณภาพ': {
    image: '/images/badges/quality-reviewer-cute-v2.webp',
    heading: 'รีวิวที่ดี อาจเปลี่ยนมุมมองของใครบางคน',
    paragraphs: [
      'การรีวิวไม่ใช่เพียงการบอกว่าชอบหรือไม่ชอบ แต่คือการถ่ายทอดความรู้สึก ความประทับใจ และมุมมองที่แตกต่างออกไป',
      'ความคิดเห็นที่ตั้งใจเขียนของคุณกำลังช่วยให้ผู้อ่านคนอื่นมองเห็นคุณค่าของเรื่องราวในมุมใหม่',
    ],
    requirement: 'มีรีวิวที่ได้รับการกดว่า “มีประโยชน์” ครบ', target: '10 รีวิว',
    progress: { current: 4, total: 10, unit: 'รีวิว' },
  },
};

type ProfileWriter = Pick<FollowingWriter, 'name' | 'image' | 'href'>;

export default function ReaderProfile({ writerDirectory }: { writerDirectory: ProfileWriter[] }) {
  const [detail, setDetail] = useState({ title: '', body: '' });
  const achievement = achievementDetails[detail.title];
  const detailDialog = useRef<HTMLDialogElement>(null);
  const detailTrigger = useRef<HTMLElement | null>(null);
  function openDetail(trigger: HTMLElement, title: string, body: string) { detailTrigger.current = trigger; setDetail({ title, body }); detailDialog.current?.showModal(); }
  const { reader, writers: postingWriters } = usePostingIdentity();
  const [introduction, setIntroduction] = useState(sampleReaderBio);
  const [draftBio, setDraftBio] = useState(sampleReaderBio);
  const [draftReader, setDraftReader] = useState({ name: reader.name, avatar: reader.avatar });
  const [editor, setEditor] = useState<'reader' | 'bio' | null>(null);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [preview, setPreview] = useState(false);
  const [writtenDrafts, setWrittenDrafts] = useState<WriterDraft[]>([]);
  const [writerProjects, setWriterProjects] = useState<WriterPreviewProject[]>(previewWriterProjects);
  const [followedWriters, setFollowedWriters] = useState<ProfileWriter[]>();
  const visibleFollowedWriters = preview ? followedWriters : followedWriters?.slice(0, profilePreviewCount);
  const visibleBadges = preview ? badges.filter(badge => badge.earned) : badges.slice(0, profilePreviewCount);
  const [favoriteGenres, setFavoriteGenres] = useState(sampleGenres);
  const [openGenreManager, setOpenGenreManager] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const editTrigger = useRef<HTMLElement | null>(null);
  const profilePhotoInput = useRef<HTMLInputElement>(null);
  const profilePhotoRequest = useRef(0);
  const hasBio = Boolean(introduction.text || introduction.images.length);
  useEffect(() => {
    function syncDrafts() {
      try {
        setWrittenDrafts(readWriterDrafts());
        setWriterProjects(readManagedPreviewProjects());
      } catch {
        setWrittenDrafts([]);
      }
    }
    syncDrafts();
    return subscribeWriterDrafts(syncDrafts);
  }, []);
  useEffect(() => {
    const saved = readReaderBio();
    if (saved) setIntroduction(saved);
  }, []);
  useEffect(() => {
    if (!editor || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    if (editor === 'bio') dialog.current.querySelector<HTMLElement>('[contenteditable]')?.focus();
  }, [editor]);
  useEffect(() => {
    function syncGenres() {
      const genres = readStoredGenres()?.filter(genre => selectableGenreLabels.includes(genre));
      setFavoriteGenres(genres?.slice(0, maxSelectedGenres) ?? sampleGenres);
    }
    function onStorage(event: StorageEvent) {
      if (event.key === selectedGenresStorageKey || event.key === null) syncGenres();
    }
    syncGenres();
    const url = new URL(window.location.href);
    if (url.searchParams.has(manageFavoriteGenresParam)) {
      url.searchParams.delete(manageFavoriteGenresParam);
      window.history.replaceState(null, '', url);
      setOpenGenreManager(true);
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', syncGenres);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', syncGenres);
    };
  }, []);
  useEffect(() => {
    function syncFollows() {
      const writers = writerDirectory
        .filter(({ name }) => isWriterFollowed(name))
        .map(writer => ({ writer, followedAt: getWriterFollowedAt(writer.name) }))
        .sort((first, second) => second.followedAt - first.followedAt);
      setFollowedWriters(writers.map(({ writer }) => writer));
    }
    syncFollows();
    return subscribeWriterFollows(syncFollows);
  }, [writerDirectory]);
  function openEdit(trigger: HTMLElement, mode: 'reader' | 'bio' = 'reader') {
    editTrigger.current = trigger;
    if (mode === 'bio') setDraftBio(introduction);
    else setDraftReader({ name: reader.name, avatar: reader.avatar });
    setEditor(mode);
  }
  function closeEdit() {
    profilePhotoRequest.current++;
    setImagesLoading(false);
    setEditError('');
    setEditor(null);
    editTrigger.current?.focus();
  }
  async function chooseProfilePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    const request = ++profilePhotoRequest.current;
    setEditError('');
    setImagesLoading(true);
    try {
      const avatar = await prepareProfilePhoto(file);
      if (request === profilePhotoRequest.current) setDraftReader(current => ({ ...current, avatar }));
    } catch (error) {
      if (request === profilePhotoRequest.current) setEditError(error instanceof Error ? error.message : 'เปิดรูปนี้ไม่ได้ กรุณาลองใหม่');
    } finally {
      if (request === profilePhotoRequest.current) setImagesLoading(false);
    }
  }
  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (imagesLoading || !editor) return;
    try {
      if (editor === 'bio') {
        if (draftBio.text.length > maxReaderBioLength) {
          setEditError(`ข้อความแนะนำตัวยาวเกิน ${maxReaderBioLength.toLocaleString('en-US')} ตัวอักษร`);
          return;
        }
        saveReaderBio(draftBio);
        setIntroduction(draftBio);
      } else {
        const name = draftReader.name.trim();
        if (!name) {
          setEditError('กรุณากรอกชื่อที่แสดง');
          return;
        }
        saveReaderIdentityDetails({ name, avatar: draftReader.avatar });
      }
    } catch {
      setEditError(editor === 'bio' ? 'บันทึกข้อความแนะนำตัวไม่สำเร็จ ลองนำรูปบางรูปออกแล้วบันทึกอีกครั้ง' : 'บันทึกโปรไฟล์ไม่สำเร็จ กรุณาลองอีกครั้ง');
      return;
    }
    dialog.current?.close();
  }
  function selectFavoriteGenres(genres: string[]) {
    setFavoriteGenres(genres);
    saveReaderGenres(genres);
  }
  const publicProfileParams = new URLSearchParams({ name: reader.name, local: '1' });
  if (reader.avatar.startsWith('/images/')) publicProfileParams.set('avatar', reader.avatar);
  const profileTitle = preview ? 'โปรไฟล์ผู้อ่าน' : 'โปรไฟล์ของฉัน';

  return (
    <div className={`ds-page-shell min-h-screen ${styles.page}`}>
      <CompactPageHeader
        backHref="/"
        backLabel="กลับไปหน้าก่อนหน้า"
        brandHref="/"
        browserBack
        context={profileTitle}
        title={reader.name}
        sticky
      />
      <UnbuiltPageGuard>
        <main className={styles.container}>
          <div className={styles.toolbar}>
            <h1 className="text-ds-h2">{profileTitle}</h1>
          </div>
          {preview && <div className={styles.previewBar}>กำลังดูตัวอย่างโปรไฟล์สาธารณะ<button onClick={() => setPreview(false)} className="ds-button-secondary px-4 py-2">กลับไปจัดการโปรไฟล์</button></div>}
          <section className={`ds-card ${styles.hero}`} aria-label="ข้อมูลผู้อ่าน">
            <div className={styles.cover}><Image src="/images/reader-welcome-bg.webp" alt="" fill sizes="(max-width: 1400px) 100vw, 1400px" priority className="object-cover" /><div className={styles.coverShade} /></div>
            <div className={styles.profileInfo}>
              <Image src={reader.avatar} alt={`รูปโปรไฟล์ ${reader.name}`} width={132} height={132} className={styles.avatar} />
              <div className={styles.bio}><h2 className="text-ds-h2">{reader.name}</h2><p className="mt-ds-1 text-ds-body-sm text-arn-subtle">@{readerAccountName}</p><p className="mt-ds-2 text-ds-meta text-arn-subtle"><FontAwesomeIcon aria-hidden="true" icon={faCalendarDays} className="mr-ds-2" />เข้าร่วม ArnSpace ตุลาคม 2026</p></div>
              {!preview && <div className={styles.actions}><button aria-haspopup="dialog" onClick={event => openEdit(event.currentTarget)} className="ds-button-primary" type="button"><FontAwesomeIcon aria-hidden="true" icon={faPen} />แก้ไขโปรไฟล์</button><button className="ds-button-secondary" onClick={() => setPreview(true)}><FontAwesomeIcon aria-hidden="true" icon={faEye} />ดูตัวอย่างหน้าสาธารณะ</button></div>}
              {preview && (
                <PublicProfileActions
                  messageHref={`${messagesHref}?reader=${encodeURIComponent(readerAccountName)}`}
                  name={reader.name}
                  path={`/readers?${publicProfileParams}`}
                  readerId={readerAccountName}
                />
              )}
            </div>
          </section>
          <div className="mt-ds-4 grid items-start gap-ds-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
            <div className="grid min-w-0 gap-ds-4">
              <ProfilePenNames drafts={writtenDrafts} projects={writerProjects} publicPreview={preview} writers={postingWriters} />
              <ProfileWrittenWorks drafts={writtenDrafts} projects={writerProjects} key={preview ? 'public' : 'owner'} publicPreview={preview} writers={postingWriters} />
            </div>
            <div className="grid min-w-0 gap-ds-4">
              {(!preview || hasBio) && (
                <section aria-labelledby="profile-bio-title" className="ds-card p-ds-4">
                  <div className="flex flex-wrap items-center justify-between gap-ds-2">
                    <h2 className="text-ds-h3" id="profile-bio-title">แนะนำตัว</h2>
                    {!preview && (
                      <button aria-haspopup="dialog" className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3" onClick={event => openEdit(event.currentTarget, 'bio')} type="button">
                        <FontAwesomeIcon aria-hidden="true" icon={faPen} />{hasBio ? 'แก้ไขแนะนำตัว' : 'เขียนแนะนำตัว'}
                      </button>
                    )}
                  </div>
                  {hasBio ? <div className="mt-ds-2"><ProfileBioContent bio={introduction} /></div> : (
                    <p className="mt-ds-2 text-ds-body text-arn-muted">เล่าให้คนที่เข้ามาดูโปรไฟล์รู้จักคุณผ่านข้อความและรูปภาพ</p>
                  )}
                </section>
              )}
              <ProfileContacts publicPreview={preview} />
              {!preview && (
                <section aria-labelledby="profile-genres-title" className="ds-card p-ds-4">
                  <div className={styles.sectionTitle}>
                    <h2 className="scroll-mt-24 text-ds-h3" id="profile-genres-title">แนวที่ชอบ</h2>
                    <CategoryFilter
                      favoritesLabel="จัดการ"
                      openRequested={openGenreManager}
                      onOpen={() => setOpenGenreManager(false)}
                      onSelectGenres={selectFavoriteGenres}
                      selected=""
                      selectedGenres={favoriteGenres}
                    />
                  </div>
                  {favoriteGenres.length > 0 ? (
                    <ul className="flex flex-wrap gap-ds-2">
                      {favoriteGenres.map(genre => <li className="ds-chip px-ds-3 py-ds-1 text-ds-body-sm text-arn-accent-soft" key={genre}>{genre}</li>)}
                    </ul>
                  ) : (
                    <p className="text-ds-body-sm text-arn-muted">ยังไม่ได้เลือกแนวที่ชอบ</p>
                  )}
                </section>
              )}
              <section aria-labelledby="profile-badges-title" className="ds-card p-ds-4" id="profile-badges">
                <div className={styles.sectionTitle}>
                  <h2 className="text-ds-h3" id="profile-badges-title"><FontAwesomeIcon aria-hidden="true" icon={faAward} />{preview ? 'Badge ที่ได้รับ' : 'Badge ของฉัน'}</h2>
                  {!preview && <Link href="/profile/badges" className={styles.textLink}>ดูทั้งหมด<FontAwesomeIcon aria-hidden="true" icon={faChevronRight} /></Link>}
                </div>
                <ul className={styles.badgeGrid}>
                  {visibleBadges.map(badge => (
                    <li className="min-w-0" key={badge.name}>
                      <button type="button" className={styles.badgeCard} onClick={event => openDetail(event.currentTarget, badge.name, badge.earned ? badge.detail : 'สะสมความคืบหน้าเพื่อปลดล็อก Badge นี้ · ' + badge.detail)}>
                        <span className={styles.badgeArt + ' ' + styles[badge.tone]}>
                          <Image src={badge.image} alt="" width={144} height={144} className={styles.badgeImage} />
                          <span className={styles.badgeSeal}><FontAwesomeIcon aria-hidden="true" icon={badge.earned ? faAward : faLock} /></span>
                        </span>
                        <span className={styles.badgeName}>{badge.name}</span>
                        {!badge.earned && <span className="sr-only">ยังไม่ปลดล็อก</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="profile-following-title" className="ds-card p-ds-4">
                  <div className={styles.sectionTitle}>
                    <h2 className="text-ds-h3" id="profile-following-title"><FontAwesomeIcon aria-hidden="true" icon={faUsers} />นักเขียนที่ติดตาม</h2>
                    {!preview && <Link href="/following" className={styles.textLink}>ดูทั้งหมด<FontAwesomeIcon aria-hidden="true" icon={faChevronRight} /></Link>}
                  </div>
                  {visibleFollowedWriters?.length ? (
                    <ul className={styles.followingGrid}>
                      {visibleFollowedWriters.map(writer => (
                        <li className="min-w-0" key={writer.href}>
                          <Link href={writer.href} className={styles.followingWriter}>
                            <Image src={writer.image} alt="" width={64} height={64} />
                            <strong>{writer.name}</strong>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-ds-body-sm text-arn-muted" role="status">
                      {visibleFollowedWriters ? (preview ? 'ยังไม่มีนักเขียนที่ติดตาม' : 'คุณยังไม่ได้ติดตามนักเขียน') : 'กำลังโหลดรายชื่อนักเขียน'}
                    </p>
                  )}
              </section>
            </div>
          </div>
        </main>
        <Footer />
      </UnbuiltPageGuard>
      <dialog
        ref={detailDialog}
        aria-labelledby="profile-detail-title"
        className={'ds-card ' + styles.dialog + (achievement ? ' ' + styles.achievementDialog : '')}
        onClose={() => detailTrigger.current?.focus()}
        onClick={event => { if (event.target === event.currentTarget) detailDialog.current?.close(); }}
      >
        {achievement ? <>
          <div className={styles.achievementHero}>
            <button type="button" autoFocus aria-label="ปิดรายละเอียด Badge" className={styles.achievementClose} onClick={() => detailDialog.current?.close()}>×</button>
            <span className={styles.achievementEyebrow}><FontAwesomeIcon icon={faAward} />{preview ? 'Badge ที่ได้รับ' : 'Badge ของคุณ'}</span>
            <div className={styles.achievementArtwork + (achievement.progress ? " " + styles.achievementLocked : "")}>
              <Image src={achievement.image} alt={detail.title} width={176} height={176} sizes="176px" />
              <span className={styles.achievementCheck} aria-hidden="true"><FontAwesomeIcon icon={achievement.progress ? faLock : faCheck} /></span>
            </div>
            <h2 id="profile-detail-title" className="text-ds-h2">{detail.title}</h2>
            <span className={styles.achievementStatus}><FontAwesomeIcon icon={achievement.progress ? faLock : faCheck} />{achievement.progress ? "ยังไม่ปลดล็อก" : "ปลดล็อกแล้ว"}</span>
          </div>
          <div className={styles.achievementBody}>
            <div className={styles.achievementStory}>
              <h3 className="text-ds-h3">{achievement.heading}</h3>
              {achievement.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <dl className={styles.achievementFacts}>
              <div><span className={styles.achievementFactIcon} aria-hidden="true"><FontAwesomeIcon icon={(detail.title === "Y are U so CUTE" || detail.title === "นักสะสมเรื่องโปรด") ? faHeart : (detail.title === "นักอ่านตัวยง" || detail.title === "นักอ่านทุกแนว") ? faBookOpen : faPen} /></span><div><dt>เงื่อนไขการปลดล็อก</dt><dd>{achievement.requirement} <strong>{achievement.target}</strong></dd></div>{!achievement.progress && <FontAwesomeIcon icon={faCheck} className="ml-auto text-arn-accent" aria-label="สำเร็จแล้ว" />}</div>
              {achievement.progress ? <div className={styles.achievementProgress}>
                <div className={styles.achievementProgressLabel}><dt>ความคืบหน้า</dt><dd>{achievement.progress.current} / {achievement.progress.total} {achievement.progress.unit}</dd></div>
                <progress value={achievement.progress.current} max={achievement.progress.total} aria-label="ความคืบหน้าการปลดล็อก Badge" />
                <p>เหลืออีก <strong>{achievement.progress.total - achievement.progress.current} {achievement.progress.unit}</strong> เพื่อปลดล็อก Badge นี้</p>
              </div> : <div><span className={styles.achievementFactIcon} aria-hidden="true"><FontAwesomeIcon icon={faCalendarDays} /></span><div><dt>วันที่ปลดล็อก</dt><dd>{achievement.date}</dd></div></div>}
            </dl>
            <button type="button" className={'ds-button-primary ' + styles.achievementDone} onClick={() => detailDialog.current?.close()}>รับทราบ</button>
          </div>
        </> : <>
          <h2 id="profile-detail-title" className="text-ds-h3">{detail.title}</h2>
          <p className="my-5 text-ds-body leading-7 text-arn-muted">{detail.body}</p>
          <div className="flex justify-end"><button className="ds-button-secondary px-4 py-2" onClick={() => detailDialog.current?.close()}>ปิด</button></div>
        </>}
      </dialog>
      <dialog aria-labelledby="edit-reader-profile-title" ref={dialog} className={`ds-card ${styles.dialog} ${editor === 'bio' ? styles.bioDialog : ''}`} onClose={closeEdit} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <form onSubmit={saveProfile} className="space-y-ds-5">
          <h2 id="edit-reader-profile-title" className="text-ds-h2">{editor === 'bio' ? 'แก้ไขข้อความแนะนำตัว' : 'แก้ไขโปรไฟล์ผู้อ่าน'}</h2>
          {editor === 'reader' && (
            <>
              <p className="text-ds-body-sm text-arn-muted">บัญชีหลัก <span className="break-words font-medium text-arn-text">@{readerAccountName}</span></p>
              <div className="flex flex-wrap items-center gap-ds-3 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
                <Image alt="ตัวอย่างรูปโปรไฟล์ผู้อ่าน" className="h-16 w-16 rounded-full object-cover" height={64} src={draftReader.avatar} width={64} />
                <div className="space-y-ds-1">
                  <input accept="image/jpeg,image/png,image/webp" aria-label="เลือกรูปโปรไฟล์ผู้อ่าน" hidden onChange={chooseProfilePhoto} ref={profilePhotoInput} type="file" />
                  <button className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3 disabled:opacity-50" disabled={imagesLoading} onClick={() => profilePhotoInput.current?.click()} type="button">
                    <FontAwesomeIcon aria-hidden="true" icon={faCamera} />{imagesLoading ? 'กำลังเตรียมรูป…' : 'เปลี่ยนรูปโปรไฟล์'}
                  </button>
                  <p className="text-ds-meta text-arn-muted">JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB</p>
                </div>
              </div>
              <label className="block text-ds-body-sm">
                ชื่อที่แสดง
                <input required maxLength={maxReaderDisplayNameLength} className="ds-input mt-ds-2 min-h-11 w-full px-ds-3" value={draftReader.name} onChange={event => {
                  setDraftReader(current => ({ ...current, name: event.target.value }));
                  setEditError('');
                }} />
              </label>
            </>
          )}
          {editor === 'bio' && (
            <ProfileBioEditor bio={draftBio} onBusyChange={setImagesLoading} onChange={bio => {
              setDraftBio(bio);
              setEditError('');
            }} />
          )}
          {editError && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{editError}</p>}
          <div className="flex flex-wrap justify-end gap-ds-3">
            <button type="button" className="ds-button-secondary min-h-11 px-ds-4" onClick={() => dialog.current?.close()}>ยกเลิก</button>
            <button type="submit" className="ds-button-primary min-h-11 px-ds-4 disabled:opacity-50" disabled={imagesLoading}>บันทึกการเปลี่ยนแปลง</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

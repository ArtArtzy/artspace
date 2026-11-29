"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { faBookBookmark, faBookOpen, faCheck, faHouse, faTableColumns, faUsers, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { unbuiltPages, type UnbuiltPage } from "@/data/unbuilt-pages";
import { readerSetupHiddenKey, readerSetupPendingKey } from "@/data/reader-preferences";
import { setPostingIdentityId, type PostingIdentity } from "@/data/reader-profile";
import { countUnreadMessages, inboxThreads } from "@/data/reader-messages";
import ProfileMenu from "@/components/ProfileMenu";
import UnbuiltPageModal from "@/components/UnbuiltPageModal";
import UnbuiltPageGuard from "@/components/UnbuiltPageGuard";
import useBlockedMessageContacts from "@/components/useBlockedMessageContacts";
import { rememberGuestAuthState, setStoredAuthState, useStoredAuthState } from "@/components/useHomeAuth";
import usePostingIdentity from "@/components/usePostingIdentity";
import type { ReadModeId } from "@/components/ReadSubMenu";

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path d="m20 20-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg aria-hidden="true" className="h-[19px] w-[19px]" fill="none" viewBox="0 0 24 24">
      <path d="m14.5 5.5 4 4M4 20l1.4-5.2L15.8 4.4a2.1 2.1 0 0 1 3 3L8.4 17.8 4 20Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M13 7.5 16.5 11" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg aria-hidden="true" className="h-7 w-7" fill="none" viewBox="0 0 24 24">
      <path d="M6.75 16.25h10.5l-1.1-1.67a3.75 3.75 0 0 1-.62-2.07V9.75a3.53 3.53 0 0 0-7.06 0v2.76c0 .73-.21 1.45-.62 2.07l-1.1 1.67ZM10.25 19.25h3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

function MenuBookIcon({ active }: { active: boolean }) {
  return (
    <svg aria-hidden="true" className={`h-[18px] w-[18px] shrink-0 ${active ? "" : "invisible hidden xl:block"}`} fill="none" viewBox="0 0 24 24">
      <path d="M4.5 5.5h5.2a2.3 2.3 0 0 1 2.3 2.3v11a2.3 2.3 0 0 0-2.3-2.3H4.5v-11ZM19.5 5.5h-5.2A2.3 2.3 0 0 0 12 7.8v11a2.3 2.3 0 0 1 2.3-2.3h5.2v-11Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

type NotificationItem = {
  title: string;
  description: string;
  time: string;
  image?: string;
  icon?: "sparkle" | "trophy" | "users" | "settings";
};

const notifications: NotificationItem[] = [
  { title: "'เธอไม่ใช่ตัวของเรา' อัปเดตตอนที่ 21 แล้ว", description: "BlueOrbit เพิ่มตอนใหม่", time: "5 นาทีที่แล้ว", image: "/images/book-city-echoes.webp" },
  { title: "MildyMoon ตอบกลับคอมเมนต์ของคุณ", description: "\"ชอบประโยคนี้มากเลยค่ะ\"", time: "18 นาทีที่แล้ว", image: "/images/writers/moonlit.webp" },
  { title: "เรื่องใหม่ในหมวดแฟนตาซีที่คุณอาจชอบ", description: "แนะนำตามหมวดโปรดของคุณ", time: "1 ชั่วโมงที่แล้ว", icon: "sparkle" },
  { title: "คุณอ่านครบ 100 ตอนแล้ว", description: "ปลดล็อกบันทึกประจำวัน", time: "2 ชั่วโมงที่แล้ว", icon: "trophy" },
  { title: "กิจกรรมเขียนเรื่องสั้นเดือนนี้ปิดแล้ว", description: "เข้าร่วมและส่งผลงานได้วันนี้", time: "วันนี้", icon: "users" },
  { title: "เพิ่มฟีเจอร์หมวดโปรดของคุณแล้ว", description: "เลือกหมวดที่อยากให้แสดงบนหน้าแรกได้", time: "เมื่อวาน", icon: "settings" },
];

function NotificationIcon({ icon }: { icon: NonNullable<NotificationItem["icon"]> }) {
  if (icon === "sparkle") {
    return <svg aria-hidden="true" className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24"><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" opacity=".7" /></svg>;
  }

  if (icon === "trophy") {
    return <svg aria-hidden="true" className="h-8 w-8" fill="none" viewBox="0 0 24 24"><path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z" stroke="currentColor" strokeWidth="1.8" /><path d="M8 6H5.5v1.5A3.5 3.5 0 0 0 9 11M16 6h2.5v1.5A3.5 3.5 0 0 1 15 11M12 12.5V17M8.5 20h7M10 17h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /></svg>;
  }

  if (icon === "users") {
    return <svg aria-hidden="true" className="h-8 w-8" fill="none" viewBox="0 0 24 24"><circle cx="9" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.8" /><circle cx="16.5" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.8" /><path d="M4.5 18a4.5 4.5 0 0 1 9 0M14 17a3.5 3.5 0 0 1 6.5 1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /></svg>;
  }

  return <svg aria-hidden="true" className="h-8 w-8" fill="none" viewBox="0 0 24 24"><path d="m12 3 1.25 1.8 2.2-.15.65 2.1 2.05.8-.55 2.15 1.55 1.55-1.55 1.55.55 2.15-2.05.8-.65 2.1-2.2-.15L12 21l-1.25-1.8-2.2.15-.65-2.1-2.05-.8.55-2.15L4.85 12l1.55-1.55-.55-2.15 2.05-.8.65-2.1 2.2.15L12 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" /><circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

function NotificationMenu({ onOpenAll, onOpenNotification }: { onOpenAll: () => void; onOpenNotification: (index: number) => void }) {
  return (
    <div data-home-notification-menu aria-label="รายการแจ้งเตือน" className="ds-card fixed right-ds-4 top-[82px] z-50 w-[410px] max-w-[calc(100vw-2rem)] overflow-hidden text-arn-text xl:absolute xl:right-0 xl:top-[calc(100%+28px)]" role="dialog">
      <div className="flex items-center justify-between border-b border-white/[0.09] px-5 py-4">
        <h2 className="text-[17px] font-semibold">การแจ้งเตือน</h2>
        <button className="text-[11px] text-[#31e985] transition hover:text-white" onClick={onOpenAll} type="button">อ่านทั้งหมด</button>
      </div>
      <div className="max-h-[calc(100vh-150px)] overflow-y-auto">
        {notifications.map((notification, index) => (
          <button className="group flex w-full items-center gap-4 border-b border-white/[0.08] px-4 py-3 text-left transition last:border-b-0 hover:bg-white/[0.04]" key={notification.title} onClick={() => onOpenNotification(index)} type="button">
            {notification.image ? (
              <Image alt="" className="h-[58px] w-[58px] shrink-0 rounded-full object-cover ring-1 ring-white/[0.12]" height={58} src={notification.image} width={58} />
            ) : (
              <span className={`flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full ring-1 ${notification.icon === "sparkle" ? "bg-[#241837] text-[#bd55ff] ring-[#753ba0]/50" : notification.icon === "trophy" ? "bg-[#332b15] text-[#f6c42d] ring-[#9e771b]/50" : notification.icon === "users" ? "bg-[#0b3324] text-[#16e986] ring-[#159058]/60" : "bg-[#1b211f] text-[#d4dfda] ring-white/25"}`}>
                <NotificationIcon icon={notification.icon!} />
              </span>
            )}
            <span className="min-w-0 flex-1 py-0.5">
              <span className="block truncate text-[14px] font-semibold leading-6 text-white group-hover:text-[#50f39a]">{notification.title}</span>
              <span className="block truncate text-[12px] leading-5 text-white/55">{notification.description}</span>
              <span className="block text-[11px] leading-5 text-white/35">{notification.time}</span>
            </span>
            <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#15e985] shadow-[0_0_10px_rgba(21,233,133,.5)]" />
          </button>
        ))}
      </div>
    </div>
  );
}

function LogoutConfirmModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div aria-label="ยืนยันการออกจากระบบ" aria-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020504]/75 px-5 backdrop-blur-[3px]" onClick={onCancel} role="dialog">
      <div className="ds-card w-full max-w-[390px] overflow-hidden" onClick={(event) => event.stopPropagation()}>
        <div className="flex justify-center pt-7">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#ff7277]/40 bg-[#3a171b] text-[#ff8589] shadow-[0_0_22px_rgba(255,90,97,.14)]">
            <svg aria-hidden="true" className="h-7 w-7" fill="none" viewBox="0 0 24 24">
              <path d="M10 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H10M14 8l4 4-4 4M9 12h9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
            </svg>
          </div>
        </div>
        <div className="px-7 pb-7 pt-5 text-center">
          <h2 className="text-[20px] font-semibold text-white">ต้องการออกจากระบบหรือไม่?</h2>
          <p className="mt-2 text-[13px] leading-6 text-white/55">คุณจะต้องเข้าสู่ระบบอีกครั้งเพื่อกลับมาใช้งานบัญชีนี้</p>
          <div className="mt-6 flex gap-3">
            <button className="h-10 flex-1 rounded-[8px] border border-white/[0.16] bg-white/[0.04] text-[13px] font-medium text-white/75 transition hover:border-white/30 hover:bg-white/[0.08] hover:text-white" onClick={onCancel} type="button">ยกเลิก</button>
            <button className="h-10 flex-1 rounded-[8px] border border-[#ff686f]/60 bg-[#a92e38] text-[13px] font-semibold text-white transition hover:bg-[#c63b46]" onClick={onConfirm} type="button">ออกจากระบบ</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const links = [
  { label: "หน้าหลัก", href: "/", icon: faHouse },
  { label: "นิยาย", href: "/read", icon: faBookOpen },
  { label: "แฟนฟิค", href: "/read/fanfic", icon: faBookBookmark },
  { label: "การ์ตูน", href: "/read/cartoon", icon: faTableColumns },
  { label: "ชุมชน", href: "/community", icon: faUsers },
];

function MobileMenuBackdrop({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      data-mobile-menu-backdrop
      aria-label="ปิดเมนู"
      tabIndex={-1}
      className="fixed inset-x-0 bottom-0 top-[82px] z-40 touch-none bg-black/65 backdrop-blur-sm xl:hidden"
      onClick={onClose}
    />
  );
}

type TopMenuProps = {
  fixed?: boolean;
  sticky?: boolean;
  initialLoggedIn?: boolean;
  activeReadMode?: ReadModeId;
  unreadMessageCount?: number;
};

export default function TopMenu({ fixed = false, sticky = false, initialLoggedIn = true, activeReadMode, unreadMessageCount }: TopMenuProps) {
  const pathname = usePathname();
  const isWriterStudio = pathname.startsWith("/write/");
  const router = useRouter();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [switchedProfile, setSwitchedProfile] = useState<PostingIdentity | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [pendingUnbuiltPage, setPendingUnbuiltPage] = useState<{ page: UnbuiltPage; href: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const storedAuth = useStoredAuthState();
  const isLoggedIn = storedAuth ?? initialLoggedIn;
  const { identity, reader, writers } = usePostingIdentity();
  const blockedContacts = useBlockedMessageContacts();
  const notificationRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const profileMenuId = useId();
  const profileRef = useRef<HTMLDivElement>(null);
  const profileTrigger = useRef<HTMLButtonElement>(null);
  const isLinkActive = (href: string) => {
    if (activeReadMode) {
      const activeHref = { novel: "/read", fanfic: "/read/fanfic", cartoon: "/read/cartoon" }[activeReadMode];
      return href === activeHref;
    }
    if (href === "/" || href === "/read") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    event.currentTarget.closest("details")?.removeAttribute("open");
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  };

  function closeMobileMenu(restoreFocus = false) {
    const menu = mobileMenuRef.current;
    if (!menu?.open) return;
    menu.open = false;
    if (restoreFocus) menu.querySelector("summary")?.focus();
  }

  const handleLogout = () => {
    setIsLogoutConfirmOpen(false);
    setIsNotificationsOpen(false);
    setIsProfileOpen(false);
    setSwitchedProfile(null);
    window.localStorage.removeItem(readerSetupHiddenKey);
    try {
      window.sessionStorage.removeItem(readerSetupPendingKey);
    } catch {
      // Session storage is optional in the mock login flow.
    }
    setStoredAuthState(false);
  };

  function switchProfile(profile: PostingIdentity) {
    if (profile.id !== identity.id) {
      setPostingIdentityId(profile.id);
      setSwitchedProfile(profile);
    }
    setIsProfileOpen(false);
    profileTrigger.current?.focus();
  }

  useEffect(() => {
    if (!switchedProfile) return;
    const timeout = window.setTimeout(() => setSwitchedProfile(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [switchedProfile]);

  useEffect(() => {
    if (storedAuth === undefined && !initialLoggedIn) rememberGuestAuthState();
  }, [initialLoggedIn, storedAuth]);

  useEffect(() => {
    if (!isNotificationsOpen && !isProfileOpen && !isLogoutConfirmOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!notificationRef.current?.contains(target)) setIsNotificationsOpen(false);
      if (!profileRef.current?.contains(target)) setIsProfileOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isProfileOpen) profileTrigger.current?.focus();
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
        setIsLogoutConfirmOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNotificationsOpen, isProfileOpen, isLogoutConfirmOpen]);

  return (
    <UnbuiltPageGuard>
      <header className={`${fixed ? "fixed inset-x-0 top-0 z-50" : sticky ? "sticky top-0 z-50" : "relative"} border-b border-arn-border bg-arn-canvas text-arn-text`}>
      <div data-home-header className={`mx-auto flex h-[82px] max-w-[1400px] items-center gap-ds-2 px-ds-4 max-[359px]:gap-ds-1 max-[359px]:px-ds-2 md:px-ds-6 xl:gap-ds-4 ${isLoggedIn ? "xl:px-ds-8" : "xl:max-w-screen-2xl 2xl:px-ds-8"}`}>
        <details
          data-home-mobile-menu
          className="shrink-0 xl:hidden"
          ref={mobileMenuRef}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeMobileMenu(true);
          }}
        >
          <summary className="ds-focus flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-ds-md border border-arn-border text-arn-text [&::-webkit-details-marker]:hidden" aria-label="เปิดหรือปิดเมนูหลัก"
            onClick={() => { setIsProfileOpen(false); setIsNotificationsOpen(false); }}>
            <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </summary>
          <MobileMenuBackdrop onClose={() => closeMobileMenu(true)} />
          <div data-home-mobile-panel
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-82px)] overflow-y-auto overscroll-contain border-y border-arn-border bg-arn-canvas p-ds-3 shadow-ds-floating md:left-ds-6 md:right-auto md:w-96 md:rounded-b-ds-md md:border-x"
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("a[href]")) event.currentTarget.closest("details")?.removeAttribute("open");
            }}
          >
            <form className="ds-input flex items-center" role="search" onSubmit={handleSearchSubmit}>
              <button aria-label="ค้นหา" className="ds-focus grid h-11 w-11 shrink-0 place-items-center rounded-ds-sm text-arn-muted hover:text-arn-accent" type="submit"><SearchIcon /></button>
              <input aria-label="ค้นหาเรื่องหรือนามปากกา" className="min-w-0 flex-1 bg-transparent pr-ds-3 text-base text-arn-text outline-none placeholder:text-ds-body-sm placeholder:text-arn-muted" onChange={(event) => setSearchQuery(event.target.value)} placeholder="ค้นหาเรื่อง นามปากกา" type="search" value={searchQuery} />
            </form>
            <nav aria-label="เมนูหลักสำหรับจอเล็ก" className="my-ds-4 grid gap-ds-1 border-y border-arn-border py-ds-3">
              {links.map(({ href, label, icon }) => {
                const active = isLinkActive(href);
                return (
                  <Link key={href} aria-current={active ? "page" : undefined}
                    className={`ds-focus group flex min-h-11 items-center gap-ds-3 rounded-ds-md px-ds-1 text-ds-body-sm font-medium hover:bg-arn-soft hover:text-arn-accent ${active ? "text-arn-accent" : "text-arn-text"}`}
                    href={href}
                  >
                    <FontAwesomeIcon icon={icon} aria-hidden="true" className={`h-4 w-4 shrink-0 ${active ? "text-arn-accent" : "text-arn-muted group-hover:text-arn-accent"}`} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <Link aria-current={pathname === "/write/projects" ? "page" : undefined}
              className="ds-button-secondary flex min-h-11 w-full gap-ds-2 rounded-ds-md border-arn-accent text-ds-body-sm text-arn-accent hover:bg-arn-raised"
              href="/write/projects"
            >
              <PenIcon /> เขียนเรื่อง
            </Link>
          </div>
        </details>

        <Link data-home-logo aria-label="ARN SPACE หน้าหลัก" className={`flex min-w-0 items-center xl:shrink-0 ${isLoggedIn ? "xl:-ml-4" : ""}`} href="/">
          <Image alt="ARN SPACE — Read Write Belong" className={`h-auto w-[173px] md:w-44 ${isLoggedIn ? "2xl:w-[238px]" : "2xl:w-[200px]"}`} height={80} priority src="/images/arnspace-logo.webp" width={238} />
        </Link>

        <nav data-home-desktop-nav aria-label="เมนูหลัก" className={`hidden h-full items-center xl:flex xl:gap-ds-1 ${isLoggedIn ? "" : "2xl:gap-ds-3"}`}>
          {links.map((link) => {
            const isActive = isLinkActive(link.href);

            return (
              <Link aria-current={isActive ? "page" : undefined} className={`relative flex h-[64px] min-w-[88px] items-center justify-center gap-2 rounded-[7px] border px-3 text-ds-body font-semibold transition-colors xl:min-w-16 xl:whitespace-nowrap xl:px-ds-2 2xl:text-ds-h3 ${isActive ? "border-arn-border-strong bg-arn-raised text-arn-accent shadow-ds-glow" : "border-transparent text-white/85 hover:text-white"}`} href={link.href} key={link.href}>
                <MenuBookIcon active={isActive} />
                <span>{link.label}</span>
                <span className={`absolute bottom-0.5 left-2 right-2 block h-0.5 rounded-full ${isActive ? "bg-arn-accent" : "opacity-0"}`} />
              </Link>
            );
          })}
        </nav>

        <div data-home-desktop-actions className="ml-auto flex min-w-0 items-center gap-ds-2 max-[359px]:gap-ds-1 max-xl:shrink-0 xl:gap-ds-3">
          <form className={`hidden xl:block ${isLoggedIn ? "xl:w-[405px]" : "xl:w-[264px]"}`} onSubmit={handleSearchSubmit}>
            <div className="ds-input flex h-10 w-full items-center text-white/55">
              <button aria-label="ค้นหา" className="ds-focus grid h-10 w-11 shrink-0 place-items-center rounded-ds-sm hover:text-arn-accent" type="submit"><SearchIcon /></button>
              <input aria-label="คำค้น" className="min-w-0 flex-1 bg-transparent pr-ds-3 text-sm text-white outline-none placeholder:text-white/35" onChange={(event) => setSearchQuery(event.target.value)} placeholder="ค้นหาเรื่อง นามปากกา" type="search" value={searchQuery} />
            </div>
          </form>

          <Link aria-label="เขียนเรื่อง" aria-current={pathname === "/write/projects" ? "page" : undefined} className={`group hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[#41ee91] transition xl:flex ${isWriterStudio ? "border-[#20d976] bg-[#123722] shadow-[0_0_16px_rgba(32,217,118,.2)]" : "border-[#20d976] bg-transparent hover:bg-[#123722]"}`} href="/write/projects" title="เขียนเรื่อง">
            <PenIcon />
          </Link>

          {isLoggedIn ? (
            <>
              <div className="relative" ref={notificationRef}>
                <button aria-expanded={isNotificationsOpen} aria-haspopup="dialog" aria-label="การแจ้งเตือน" className="relative text-white/90 transition hover:text-[#0ed77e] max-xl:grid max-xl:h-11 max-xl:w-11 max-xl:place-items-center" onClick={() => { closeMobileMenu(); setIsNotificationsOpen((open) => !open); setIsProfileOpen(false); }} type="button">
                  <BellIcon />
                  <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ef4a4f] text-[10px] font-bold text-white">6</span>
                </button>
                {isNotificationsOpen && (
                  <NotificationMenu
                    onOpenAll={() => {
                      setIsNotificationsOpen(false);
                      const page = unbuiltPages.find((item) => item.code === "NOTIFICATIONS-LIST-001");
                      if (page) setPendingUnbuiltPage({ page, href: page.url });
                    }}
                    onOpenNotification={(index) => {
                      setIsNotificationsOpen(false);
                      const page = unbuiltPages.find((item) => item.code === "NOTIFICATION-ITEM-001");
                      if (page) setPendingUnbuiltPage({ page, href: `/notifications/${index + 1}` });
                    }}
                  />
                )}
              </div>

              <div className="relative" ref={profileRef}>
                <button aria-controls={isProfileOpen ? profileMenuId : undefined} aria-expanded={isProfileOpen} aria-label="โปรไฟล์" className="ds-focus flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#ccebbf] bg-[#967260] p-0 shadow-[0_0_0_3px_rgba(81,164,109,0.3)] transition hover:scale-105" onClick={() => { closeMobileMenu(); setIsProfileOpen((open) => !open); setIsNotificationsOpen(false); }} ref={profileTrigger} title={identity.name} type="button">
                  <Image alt="" className="h-full w-full object-cover" height={44} src={identity.avatar} width={44} />
                </button>
                {isProfileOpen && (
                  <>
                    <MobileMenuBackdrop onClose={() => { setIsProfileOpen(false); profileTrigger.current?.focus(); }} />
                    <ProfileMenu
                      id={profileMenuId}
                      identity={identity}
                      onClose={() => setIsProfileOpen(false)}
                      onRequestLogout={() => { setIsProfileOpen(false); setIsLogoutConfirmOpen(true); }}
                      onSelect={switchProfile}
                      reader={reader}
                      unreadMessageCount={unreadMessageCount ?? countUnreadMessages(inboxThreads, blockedContacts)}
                      writers={writers}
                    />
                  </>
                )}
              </div>
            </>
          ) : (
            <Link className="ds-button-primary flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-ds-md px-ds-3 text-ds-body-sm font-semibold xl:min-h-10 xl:px-ds-4" href="/login">
              <span className="md:hidden">เข้าสู่ระบบ</span>
              <span className="hidden md:inline">เข้าสู่ระบบ/สมัครสมาชิก</span>
            </Link>
          )}
        </div>
      </div>
      {isLogoutConfirmOpen && <LogoutConfirmModal onCancel={() => setIsLogoutConfirmOpen(false)} onConfirm={handleLogout} />}
      {isLoggedIn && switchedProfile && (
        <div className="ds-card fixed bottom-ds-4 left-ds-4 z-[60] flex w-max max-w-[calc(100%-2rem)] items-center gap-ds-3 border-arn-border-strong bg-arn-raised py-ds-2 pl-ds-3 pr-ds-1 text-arn-text sm:bottom-ds-6 sm:left-ds-6">
          <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-arn-accent text-arn-accent-ink">
            <FontAwesomeIcon className="h-4 w-4" icon={faCheck} />
          </span>
          <p className="min-w-0 break-words text-ds-body-sm font-medium" role="status">สลับเป็นโปรไฟล์ “{switchedProfile.name}” แล้ว</p>
          <button aria-label="ปิดข้อความแจ้งยืนยัน" className="ds-focus grid h-11 w-11 shrink-0 place-items-center rounded-ds-sm text-arn-muted hover:text-arn-text" onClick={() => setSwitchedProfile(null)} type="button">
            <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faXmark} />
          </button>
        </div>
      )}
      {pendingUnbuiltPage && <UnbuiltPageModal href={pendingUnbuiltPage.href} onClose={() => setPendingUnbuiltPage(null)} page={pendingUnbuiltPage.page} />}
      </header>
    </UnbuiltPageGuard>
  );
}

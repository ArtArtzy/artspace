"use client";

import { faBan, faChevronDown, faEnvelope, faEnvelopeOpen, faInbox, faMagnifyingGlass, faPaperPlane, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { Fragment, type FormEvent, useEffect, useRef, useState } from "react";
import CompactPageHeader from "@/components/CompactPageHeader";
import ContentReportButton from "@/components/ContentReportButton";
import useBlockedMessageContacts, { setMessageContactBlocked } from "@/components/useBlockedMessageContacts";
import usePostingIdentity from "@/components/usePostingIdentity";
import { getWriterProfile, writerSlug } from "@/components/writerData";
import { getCommentAvatar } from "@/data/commentAvatars";
import { countUnreadMessages, inboxThreads, type InboxMessage, type InboxThread } from "@/data/reader-messages";
import { readerAccountName } from "@/data/reader-preferences";
import { writerIdentities } from "@/data/reader-profile";

const messageTime = new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" });
const tabStyle = "ds-focus inline-flex min-h-11 items-center rounded-ds-sm px-ds-3 text-ds-body-sm font-medium transition-colors";
const readerThreadId = `reader-${readerAccountName}`;
type MessageFolder = "inbox" | "requests" | "blocked";

function createContactThread(id: string, name: string, avatar?: string): InboxThread {
  return { id, name, avatar: getCommentAvatar(name, avatar), profile: "reader", previewTime: "", day: "วันนี้", unread: 0, messages: [] };
}

function MessageAvatar({ src, size = 40 }: { src: string; size?: number }) {
  return <Image alt="" className="aspect-square shrink-0 rounded-full border border-arn-border bg-arn-surface-soft object-cover" height={size} sizes={`${size}px`} src={src} unoptimized={src.startsWith("data:")} width={size} />;
}

function UnreadCount({ count }: { count: number }) {
  return <span className="relative inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-arn-accent px-ds-1 text-ds-meta font-semibold text-arn-accent-ink"><span className="sr-only">ยังไม่ได้อ่าน </span>{count}</span>;
}

function MessageConversation({ thread, profile, isBlocked, onBlockChange, onSend, onUnread, onRequest }: {
  thread: InboxThread;
  profile: { name: string; avatar: string };
  isBlocked: boolean;
  onBlockChange: (blocked: boolean) => boolean;
  onSend: (message: InboxMessage) => void;
  onUnread: () => void;
  onRequest: (accept: boolean) => void;
}) {
  const { name: profileName, avatar: profileAvatar } = profile;
  const [draft, setDraft] = useState("");
  const [blockError, setBlockError] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);
  const blockActionRef = useRef<HTMLButtonElement>(null);
  const moveBlockFocus = useRef(false);

  useEffect(() => {
    const history = historyRef.current;
    if (history) history.scrollTop = history.scrollHeight;
  }, [thread.messages]);

  useEffect(() => {
    if (!moveBlockFocus.current) return;
    moveBlockFocus.current = false;
    blockActionRef.current?.focus();
  }, [isBlocked]);

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isBlocked || thread.request) return;

    const now = new Date();
    onSend({ id: `${thread.id}-${now.getTime()}-${thread.messages.length}`, sender: "self", text, time: messageTime.format(now), day: "วันนี้", delivery: "ส่งแล้ว" });
    setDraft("");
  }

  function changeBlock(blocked: boolean) {
    moveBlockFocus.current = true;
    const updated = onBlockChange(blocked);
    setBlockError(!updated);
    if (!updated) moveBlockFocus.current = false;
    if (updated && blocked) setDraft("");
  }

  return (
    <>
      <header className="flex shrink-0 items-center gap-ds-3 border-b border-arn-border-strong bg-arn-raised px-ds-4 py-ds-3 sm:px-ds-5">
        <MessageAvatar src={thread.avatar} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-ds-h3">{thread.name}</h2>
          <p className="text-ds-meta text-arn-muted">{isBlocked ? "บัญชีที่บล็อก" : "สมาชิก ARN SPACE"}</p>
        </div>
        {!isBlocked && !thread.request && (
          <div className="flex shrink-0 items-center">
            <button aria-label={thread.unread ? "ทำเครื่องหมายว่าอ่านแล้ว" : "ทำเครื่องหมายว่ายังไม่ได้อ่าน"} className="ds-focus grid h-11 w-11 place-items-center rounded-ds-md text-arn-muted hover:bg-arn-surface hover:text-arn-accent" onClick={onUnread} title={thread.unread ? "ทำเครื่องหมายว่าอ่านแล้ว" : "ทำเครื่องหมายว่ายังไม่ได้อ่าน"} type="button">
              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={thread.unread ? faEnvelopeOpen : faEnvelope} />
            </button>
            <button aria-label={`บล็อก ${thread.name}`} className="ds-focus flex h-11 min-w-11 items-center justify-center gap-ds-2 rounded-ds-md px-ds-2 text-ds-body-sm text-[var(--arn-status-danger)] hover:bg-arn-surface" onClick={() => changeBlock(true)} ref={blockActionRef} title="บล็อก" type="button">
              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faBan} /><span className="hidden sm:inline">บล็อก</span>
            </button>
          </div>
        )}
      </header>

      <p className="flex shrink-0 items-center gap-ds-2 border-b border-arn-border bg-arn-surface px-ds-4 py-ds-2 text-ds-meta text-arn-muted sm:px-ds-5">
        <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-accent-soft" icon={faShieldHalved} />
        <span className="min-w-0 break-words">{isBlocked ? "ข้อความก่อนบล็อกในโปรไฟล์" : "คุณกำลังสนทนาในฐานะ"} <strong className="font-medium text-arn-text">{profileName}</strong></span>
      </p>

      <div aria-label={`บทสนทนากับ ${thread.name}`} aria-live="polite" className="min-h-16 flex-1 space-y-ds-4 overflow-y-auto px-ds-4 py-ds-4 sm:px-ds-5 md:min-h-0 xl:px-ds-6" ref={historyRef}>
        {thread.messages.length === 0 && <p className="py-ds-4 text-center text-ds-body-sm text-arn-muted">{isBlocked ? "ยังไม่มีข้อความในบทสนทนานี้" : `เริ่มสนทนากับ ${thread.name}`}</p>}
        {thread.messages.map((message, index) => {
          const isOutgoing = message.sender === "self";
          const previousMessage = thread.messages[index - 1];
          const day = message.day ?? thread.day;
          const report = <ContentReportButton compact target={{ kind: "message", id: message.id, context: `ข้อความจาก ${isOutgoing ? profileName : thread.name} เวลา ${message.time} น.`, contextId: thread.id }} />;
          return (
            <Fragment key={message.id}>
              {(!previousMessage || (previousMessage.day ?? thread.day) !== day) && (
                <div className="flex items-center gap-ds-3 text-ds-meta text-arn-muted">
                  <span aria-hidden="true" className="h-px flex-1 bg-arn-border" />{day}<span aria-hidden="true" className="h-px flex-1 bg-arn-border" />
                </div>
              )}
              <div className={`flex items-end gap-ds-2 ${isOutgoing ? "justify-end" : "justify-start"}`}>
                {isOutgoing && report}
                {!isOutgoing && <MessageAvatar size={28} src={thread.avatar} />}
                <div className={`min-w-0 max-w-[88%] sm:max-w-[78%] ${isOutgoing ? "text-right" : ""}`}>
                  <p className={`whitespace-pre-wrap break-words px-ds-3 py-ds-2 text-left text-ds-body-sm ${isOutgoing ? "rounded-ds-lg rounded-br-ds-sm bg-[color-mix(in_srgb,var(--arn-color-accent)_21%,var(--arn-color-surface))]" : "rounded-ds-lg rounded-bl-ds-sm bg-arn-raised"}`}>{message.text}</p>
                  <p className="mt-ds-1 text-ds-meta text-arn-muted">{message.time} น.{message.delivery && ` · ${message.delivery}`}</p>
                </div>
                {!isOutgoing && report}
              </div>
            </Fragment>
          );
        })}
      </div>

      {blockError && <p className="shrink-0 px-ds-4 py-ds-2 text-ds-body-sm text-[var(--arn-status-danger)] sm:px-ds-5" role="alert">เปลี่ยนสถานะการบล็อกไม่สำเร็จ กรุณาลองอีกครั้ง</p>}

      {isBlocked ? (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-ds-3 border-t border-arn-border-strong bg-arn-surface p-ds-4 sm:px-ds-5">
          <p className="text-ds-body-sm text-arn-muted" role="status">คุณบล็อก {thread.name} แล้ว เลิกบล็อกเพื่อกลับมาสนทนา</p>
          <button className="ds-button-secondary min-h-11 px-ds-3" onClick={() => changeBlock(false)} ref={blockActionRef} type="button">เลิกบล็อก</button>
        </div>
      ) : thread.request ? (
        <div className="shrink-0 border-t border-arn-border-strong bg-arn-surface p-ds-4 sm:px-ds-5">
          <p className="text-ds-body-sm text-arn-muted">ยอมรับคำขอของ {thread.name} เพื่อเริ่มสนทนา</p>
          <div className="mt-ds-2 flex flex-wrap gap-ds-2">
            <button className="ds-button-primary min-h-11 px-ds-3" onClick={() => onRequest(true)} type="button">ยอมรับคำขอ</button>
            <button className="ds-button-secondary min-h-11 px-ds-3" onClick={() => onRequest(false)} type="button">ปฏิเสธ</button>
            <button className="ds-button-secondary min-h-11 px-ds-3 text-[var(--arn-status-danger)]" onClick={() => changeBlock(true)} ref={blockActionRef} type="button">บล็อก</button>
          </div>
        </div>
      ) : (
        <form className="shrink-0 border-t border-arn-border-strong bg-arn-surface p-ds-4 sm:px-ds-5" onSubmit={sendMessage}>
          <p className="mb-ds-2 flex items-center gap-ds-2 text-ds-meta text-arn-muted">
            <MessageAvatar size={24} src={profileAvatar} />
            <span className="min-w-0 break-words">ส่งในนาม {profileName}</span>
          </p>
          <div className="flex items-center gap-ds-2">
            <input aria-label="พิมพ์ข้อความ" className="ds-input ds-focus min-h-11 min-w-0 flex-1 rounded-full px-ds-4 text-ds-body-sm placeholder:text-arn-muted" maxLength={2000} onChange={(event) => setDraft(event.target.value)} placeholder="พิมพ์ข้อความ…" value={draft} />
            <button aria-label="ส่งข้อความ" className="ds-button-primary h-11 w-11 shrink-0 rounded-ds-md disabled:cursor-not-allowed disabled:opacity-40" disabled={!draft.trim()} type="submit">
              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faPaperPlane} />
            </button>
          </div>
        </form>
      )}
    </>
  );
}

export default function MessageInbox({ initialThreadId, recipient, readerRecipient = false }: { initialThreadId?: string; recipient?: { slug: string; name: string; avatar: string }; readerRecipient?: boolean }) {
  const blockedContacts = useBlockedMessageContacts();
  const { reader, writers } = usePostingIdentity();
  const existingThread = inboxThreads.find(thread => thread.id === initialThreadId)
    ?? (recipient && inboxThreads.find(thread => thread.name.toLowerCase() === recipient.name.toLowerCase()));
  const newThread = readerRecipient ? createContactThread(readerThreadId, reader.name, reader.avatar)
    : recipient && !existingThread ? createContactThread(`writer-${recipient.slug}`, recipient.name, recipient.avatar) : undefined;
  const initialThread = existingThread ?? newThread;
  const [savedThreads, setThreads] = useState(() => newThread ? [newThread, ...inboxThreads] : inboxThreads);
  const threads = readerRecipient ? savedThreads.map(thread => thread.id === readerThreadId ? { ...thread, name: reader.name, avatar: reader.avatar } : thread) : savedThreads;
  const [selectedId, setSelectedId] = useState(initialThread?.id);
  const [openedOnMobile, setOpenedOnMobile] = useState(Boolean(initialThread));
  const [profile, setProfile] = useState("all");
  const [query, setQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<MessageFolder>();

  const profiles = [reader, ...writers.filter(profile => writerIdentities.some(writer => writer.id === profile.id))];
  const profileOf = (id: InboxThread["profile"]) => profiles.find(identity => identity.id === id) ?? reader;
  const folderOf = (thread: InboxThread): MessageFolder => blockedContacts.has(thread.name) ? "blocked" : thread.request ? "requests" : "inbox";
  const folder = selectedFolder ?? (initialThread ? folderOf(initialThread) : "inbox");
  const blockedWriters = [...blockedContacts].filter(contact => !threads.some(thread => thread.name === contact))
    .map(contact => {
      const slug = writerSlug(contact);
      return createContactThread(`writer-${slug}`, contact, getWriterProfile(slug)?.image);
    });
  const scopedThreads = [...threads, ...blockedWriters].filter(thread => profile === "all" || thread.profile === profile);
  const requestCount = scopedThreads.filter(thread => folderOf(thread) === "requests").length;
  const blockedCount = new Set(scopedThreads.filter(thread => blockedContacts.has(thread.name)).map(thread => thread.name)).size;
  const unreadCount = countUnreadMessages(threads, blockedContacts);
  const searchableText = query.trim().toLocaleLowerCase();
  const currentThreads = scopedThreads.filter(thread => folderOf(thread) === folder);
  const visibleThreads = currentThreads.filter(thread => (folder !== "inbox" || !unreadOnly || thread.unread > 0) && (
    !searchableText || [thread.name, ...thread.messages.map(message => message.text)].some(text => text.toLocaleLowerCase().includes(searchableText))
  ));
  const activeThread = currentThreads.find(thread => thread.id === selectedId) ?? visibleThreads[0];
  const showConversation = openedOnMobile && Boolean(activeThread);

  function openConversation(thread: InboxThread) {
    setSelectedId(thread.id);
    setOpenedOnMobile(true);
    if (!blockedContacts.has(thread.name)) setThreads(current => current.map(item => item.id === thread.id ? { ...item, unread: 0 } : item));
  }

  function sendToThread(recipient: InboxThread, message: InboxMessage) {
    if (folderOf(recipient) !== "inbox") return;
    setSelectedId(recipient.id);
    setThreads(current => current.map(thread => thread.id === recipient.id
      ? { ...thread, unread: 0, previewTime: message.time, messages: [...thread.messages, message] }
      : thread));
  }

  function respondToRequest(request: InboxThread, accept: boolean) {
    if (folderOf(request) !== "requests") return;
    if (accept) {
      setThreads(current => current.map(thread => thread.id === request.id ? { ...thread, request: false } : thread));
      setSelectedId(request.id);
      setSelectedFolder("inbox");
      setUnreadOnly(false);
    } else {
      setThreads(current => current.filter(thread => thread.id !== request.id));
      setOpenedOnMobile(false);
    }
  }

  function changeContactBlock(thread: InboxThread, blocked: boolean) {
    if (!setMessageContactBlocked(thread.name, blocked)) return false;
    setSelectedId(thread.id);
    setSelectedFolder(blocked ? "blocked" : thread.request ? "requests" : "inbox");
    setUnreadOnly(false);
    setQuery("");
    return true;
  }

  return (
    <div className="ds-page-shell flex h-dvh min-w-0 flex-col md:min-h-[42rem]">
      <CompactPageHeader
        backHref="/"
        backLabel="กลับหน้าหลัก"
        brandHref="/"
        context="ข้อความ"
        mobileBack={showConversation ? { label: "กลับไปรายการข้อความ", onClick: () => setOpenedOnMobile(false) } : undefined}
        title="กล่องข้อความ"
      />
      <main aria-labelledby="inbox-title" className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col px-ds-3 py-ds-4 md:px-ds-5 md:py-ds-5">
        <div className="mb-ds-3 flex shrink-0 flex-wrap items-center gap-ds-2">
          <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 text-arn-accent" icon={faEnvelope} />
          <h1 className="text-ds-h2" id="inbox-title">กล่องข้อความ</h1>
          {unreadCount > 0 && <span aria-live="polite" className="ds-chip border-arn-border-strong px-ds-2 text-ds-meta font-medium text-arn-accent-soft">{unreadCount} ยังไม่ได้อ่าน</span>}
        </div>

        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1 overflow-hidden rounded-ds-xl border border-arn-border-strong bg-arn-canvas md:min-h-[32rem] md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <aside aria-label="รายการข้อความ" className={`min-h-0 min-w-0 flex-col overflow-y-auto bg-arn-surface md:flex md:overflow-hidden md:border-r md:border-arn-border-strong ${showConversation ? "hidden" : "flex"}`}>
            <div className="shrink-0 space-y-ds-2 border-b border-arn-border-strong p-ds-3 sm:p-ds-4">
              <h2 className="text-ds-h3">ข้อความ</h2>
              <label className="relative block">
                <span className="sr-only">เลือกโปรไฟล์</span>
                <select className="ds-input ds-focus min-h-11 w-full appearance-none px-ds-3 pr-ds-8 text-ds-body-sm" onChange={(event) => setProfile(event.target.value)} value={profile}>
                  <option value="all">ทุกโปรไฟล์</option>
                  {profiles.map(identity => <option key={identity.id} value={identity.id}>{identity.name}</option>)}
                </select>
                <FontAwesomeIcon aria-hidden="true" className="pointer-events-none absolute right-ds-3 top-1/2 h-3 w-3 -translate-y-1/2 text-arn-muted" icon={faChevronDown} />
              </label>
              <label className="ds-input flex min-h-11 items-center gap-ds-2 rounded-full px-ds-3 text-arn-muted focus-within:border-arn-accent">
                <FontAwesomeIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" icon={faMagnifyingGlass} />
                <input aria-label="ค้นหาข้อความ" className="min-w-0 flex-1 bg-transparent text-ds-body-sm text-arn-text outline-none placeholder:text-arn-muted" onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหาข้อความ…" type="search" value={query} />
              </label>
              <div aria-label="ตัวกรองข้อความ" className="flex flex-wrap gap-ds-1" role="group">
                {[{ label: "ทั้งหมด", unread: false }, { label: "ยังไม่ได้อ่าน", unread: true }].map(filter => {
                  const selected = folder === "inbox" && unreadOnly === filter.unread;
                  return <button aria-pressed={selected} className={`${tabStyle} ${selected ? "bg-arn-raised text-arn-accent-soft" : "text-arn-muted hover:text-arn-text"}`} key={filter.label} onClick={() => { setSelectedFolder("inbox"); setUnreadOnly(filter.unread); }} type="button">{filter.label}</button>;
                })}
              </div>
              {([
                { id: "requests", label: "คำขอส่งข้อความ", count: requestCount, icon: faInbox },
                { id: "blocked", label: "บัญชีที่บล็อก", count: blockedCount, icon: faBan },
              ] as const).map(({ id, label, count, icon }) => (
                <button aria-pressed={folder === id} className={`ds-focus flex min-h-11 w-full items-center gap-ds-2 rounded-ds-md border px-ds-3 text-left text-ds-body-sm font-medium transition-colors ${folder === id ? "border-arn-accent bg-arn-raised text-arn-accent-soft" : "border-arn-border-strong bg-arn-raised text-arn-text hover:border-arn-accent"}`} key={id} onClick={() => setSelectedFolder(folder === id ? "inbox" : id)} type="button">
                  <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-arn-accent-soft" icon={icon} />
                  <span className="flex-1">{label}</span>
                  {count > 0 && <span className="text-ds-meta text-arn-accent-soft">{count}</span>}
                </button>
              ))}
            </div>

            <div className="md:min-h-0 md:flex-1 md:overflow-y-auto">
              {visibleThreads.length ? (
                <ul className="divide-y divide-arn-border">
                  {visibleThreads.map(thread => {
                    const selected = thread.id === activeThread?.id;
                    const preview = thread.messages.at(-1);
                    return (
                      <li key={thread.id}>
                        <button aria-pressed={selected} className={`ds-focus flex min-h-[88px] w-full items-center gap-ds-3 border-l-2 px-ds-3 py-ds-3 text-left transition-colors sm:px-ds-4 ${selected ? "border-arn-accent bg-[color-mix(in_srgb,var(--arn-color-accent)_13%,var(--arn-color-surface))]" : "border-transparent hover:bg-arn-raised"}`} onClick={() => openConversation(thread)} type="button">
                          <MessageAvatar src={thread.avatar} />
                          <span className="min-w-0 flex-1 space-y-ds-1">
                            <span className="flex items-baseline justify-between gap-ds-2">
                              <strong className="truncate text-ds-body-sm font-semibold">{thread.name}</strong>
                              <span className="shrink-0 text-ds-caption text-arn-muted">{thread.previewTime}</span>
                            </span>
                            <span className="block truncate text-ds-meta text-arn-muted">{preview?.sender === "self" && "คุณ: "}{preview?.text ?? "เริ่มบทสนทนา"}</span>
                            <span className="flex min-h-5 items-center justify-between gap-ds-2 text-ds-caption text-arn-muted">
                              <span className="truncate">ถึง {profileOf(thread.profile).name}</span>
                              {folder === "inbox" && thread.unread > 0 && <UnreadCount count={thread.unread} />}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="p-ds-4 text-ds-body-sm text-arn-muted">{searchableText ? "ไม่พบข้อความที่ตรงกับคำค้น" : folder === "blocked" ? "ไม่มีบัญชีที่บล็อก" : folder === "requests" ? "ไม่มีคำขอส่งข้อความ" : unreadOnly ? "ไม่มีข้อความที่ยังไม่ได้อ่าน" : "ยังไม่มีข้อความในโปรไฟล์นี้"}</p>}
            </div>
          </aside>

          <section aria-label="หน้าต่างสนทนา" className={`min-h-0 min-w-0 flex-col max-md:overflow-y-auto md:flex ${showConversation ? "flex" : "hidden"}`}>
            {activeThread ? (
              <MessageConversation
                isBlocked={folder === "blocked"}
                key={activeThread.id}
                onBlockChange={(blocked) => changeContactBlock(activeThread, blocked)}
                onRequest={(accept) => respondToRequest(activeThread, accept)}
                onSend={(message) => sendToThread(activeThread, message)}
                onUnread={() => setThreads(current => current.map(thread => thread.id === activeThread.id ? { ...thread, unread: thread.unread ? 0 : 1 } : thread))}
                profile={profileOf(activeThread.profile)}
                thread={activeThread}
              />
            ) : (
              <div className="grid flex-1 place-items-center p-ds-5 text-center text-arn-muted">
                <div className="space-y-ds-2">
                  <FontAwesomeIcon aria-hidden="true" className="h-7 w-7 text-arn-accent-soft" icon={faEnvelope} />
                  <p className="text-ds-body">{folder === "blocked" ? "ไม่มีบัญชีที่บล็อกให้เปิด" : folder === "requests" ? "ไม่มีคำขอส่งข้อความให้เปิด" : "เลือกการสนทนาจากรายการข้อความ"}</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

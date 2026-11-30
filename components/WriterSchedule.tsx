"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faCalendarDays, faChevronLeft, faChevronRight, faClock, faCalendarCheck, faXmark, faCircleInfo, faBookOpen, faArrowDownWideShort, faBolt } from "@fortawesome/free-solid-svg-icons";
import { batchScheduleStepMinutes, planBatchSchedule, publishedScheduleHref, scheduleEpisodeHref, scheduleWorkspaceToday, scheduleProjects, scheduleToday, parseDay, addDays, scheduleBuddhistDate as buddhistDate, scheduleMonthDays, shiftScheduleMonth, type Publication, type ScheduleStatus, type ScheduleView } from "@/data/writer-schedule";
import { saveScheduleUpdates, useWriterScheduleItems } from "@/data/writer-schedule-store";
import WriterStudioNav from "./WriterStudioNav";
import WriterScheduleCalendar from "./WriterScheduleCalendar";
import shell from "./WriterStudioShell.module.css";
import styles from "./WriterSchedule.module.css";

function Icon({ icon }: { icon: IconDefinition }) { return <FontAwesomeIcon icon={icon} aria-hidden="true" className={styles.icon} />; }
type EditorState = { item?: Publication; date: string; repeat: "once" | "daily" | "weekly" };

export function ScheduleEditor({ initial, onClose, onSave }: { initial: EditorState; onClose: () => void; onSave: (items: Publication[]) => string | undefined }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [project, setProject] = useState(initial.item?.project ?? "moon");
  const [chapter, setChapter] = useState(initial.item?.chapter ?? 36);
  const [title, setTitle] = useState(initial.item?.title ?? "");
  const [date, setDate] = useState(initial.item?.date ?? initial.date);
  const [time, setTime] = useState(initial.item?.time ?? "20:00");
  const [status, setStatus] = useState<ScheduleStatus>(initial.item?.status ?? "scheduled");
  const [access, setAccess] = useState<Publication["access"]>(initial.item?.access ?? "public");
  const [repeat, setRepeat] = useState(initial.repeat);
  const [count, setCount] = useState(initial.repeat === "once" ? 1 : 4);
  const [error, setError] = useState("");
  const readOnly = initial.item?.status === "published";
  useEffect(() => { const element = dialog.current!; element.showModal(); return () => element.close(); }, []);
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="schedule-dialog-title" onCancel={onClose} onClick={event => { if (event.target === dialog.current) { const rect = dialog.current.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose(); } }}><form onSubmit={event => {
    event.preventDefault(); if (readOnly) return;
    if (!title.trim()) { setError("กรุณาระบุชื่อตอน"); return; }
    if (status !== "cancelled" && date < scheduleToday) { setError("กรุณาเลือกวันที่ตั้งแต่วันนี้เป็นต้นไป"); return; }
    const items = Array.from({ length: initial.item || repeat === "once" ? 1 : count }, (_, i): Publication => ({ id: initial.item?.id ?? `local-${Date.now()}-${i}`, project, chapter: chapter + i, title: title.trim() + (i ? ` (${i + 1})` : ""), date: addDays(date, i * (repeat === "weekly" ? 7 : 1)), time, status, access, views: initial.item?.views ?? 0, comments: initial.item?.comments ?? 0 }));
    const message = onSave(items); if (message) setError(message);
  }}><div className={styles.dialogHeading}><h2 id="schedule-dialog-title" className="text-ds-h2">{readOnly ? "รายละเอียดการเผยแพร่" : initial.item ? "แก้ไขกำหนดการ" : "สร้างกำหนดการใหม่"}</h2><button type="button" aria-label="ปิดหน้าต่างกำหนดการ" onClick={onClose}><Icon icon={faXmark} /></button></div><p className="text-ds-body-sm text-arn-muted">ข้อมูลทดลองในหน้านี้ · เวลาไทย (UTC+7)</p><fieldset disabled={readOnly} className={styles.formGrid}><label className={styles.fullWidth}>ผลงาน<select className="ds-input" value={project} onChange={event => setProject(event.target.value)}>{scheduleProjects.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><label>ตอนที่<input className="ds-input" type="number" min={1} max={9999} required value={chapter} onInput={event => setChapter(Number(event.currentTarget.value))} /></label><label>การเข้าถึง<select className="ds-input" value={access} onChange={event => setAccess(event.target.value as Publication["access"])}><option value="public">สาธารณะ</option><option value="members">เฉพาะสมาชิก</option></select></label><label className={styles.fullWidth}>ชื่อตอน<input className="ds-input" maxLength={100} required value={title} onChange={event => setTitle(event.target.value)} placeholder="ระบุชื่อตอนที่ต้องการเผยแพร่" /></label><label>วันที่<input className="ds-input" type="date" required min={readOnly || status === "cancelled" ? undefined : scheduleToday} value={date} onInput={event => setDate(event.currentTarget.value)} /></label><label>เวลา<input className="ds-input" type="time" required value={time} onInput={event => setTime(event.currentTarget.value)} /></label><label>สถานะ<select className="ds-input" value={status} onChange={event => setStatus(event.target.value as ScheduleStatus)}>{readOnly ? <option value="published">เผยแพร่แล้ว</option> : <><option value="scheduled">กำหนดเผยแพร่</option><option value="draft">ร่างอยู่</option>{initial.item && <option value="cancelled">ยกเลิก</option>}</>}</select></label>{!initial.item && <label>ความถี่<select className="ds-input" value={repeat} onChange={event => setRepeat(event.target.value as EditorState["repeat"])}><option value="once">ครั้งเดียว</option><option value="daily">ทุกวัน</option><option value="weekly">ทุกสัปดาห์</option></select></label>}{!initial.item && repeat !== "once" && <><label>จำนวนตอน<input className="ds-input" type="number" min={2} max={12} required value={count} onInput={event => setCount(Number(event.currentTarget.value))} /></label><p className="text-ds-caption text-arn-subtle">สร้างตอนต่อเนื่อง โดยเพิ่มเลขตอนครั้งละ 1</p></>}</fieldset>{error && <p role="alert" className={styles.error}>{error}</p>}<div className={styles.dialogActions}><button type="button" className="ds-button-secondary px-ds-4" onClick={onClose}>{readOnly ? "ปิด" : "ยกเลิก"}</button>{!readOnly && <button type="submit" className="ds-button-primary px-ds-4">บันทึกกำหนดการทดลอง</button>}</div></form></dialog>;
}

const publishingTabs = [
  ["overview", "ภาพรวม", faCalendarDays],
  ["ready", "รอตั้งเวลา", faClock],
  ["scheduled", "รอเผยแพร่", faCalendarCheck],
  ["published", "เผยแพร่แล้ว", faBookOpen],
] as const;
type PublishingTab = (typeof publishingTabs)[number][0];
const publicationLists = {
  ready: {
    title: "ตอนพร้อมเผยแพร่",
    description: "จัดการทีละตอน หรือเลือกหลายตอนพร้อมกัน",
    emptyTitle: "ยังไม่มีตอนพร้อมเผยแพร่",
    emptyDescription: "ตอนที่เขียนเสร็จและยังไม่ได้ตั้งเวลาจะอยู่ที่นี่",
    dateLabel: "เขียนเสร็จ",
    dateSortLabel: "เขียนเสร็จล่าสุด",
    icon: faClock,
  },
  scheduled: {
    title: "ตอนที่รอเผยแพร่",
    description: "ตรวจวันเวลาและแก้ไขกำหนดการของแต่ละตอน",
    emptyTitle: "ยังไม่มีตอนที่รอเผยแพร่",
    emptyDescription: "ตอนที่ตั้งเวลาแล้วจะแสดงที่นี่",
    dateLabel: "กำหนดเผยแพร่",
    dateSortLabel: "กำหนดเผยแพร่ใกล้สุด",
    icon: faCalendarCheck,
  },
  published: {
    title: "ตอนที่เผยแพร่แล้ว",
    description: "ดูประวัติการเผยแพร่และเปิดอ่านแต่ละตอน",
    emptyTitle: "ยังไม่มีตอนที่เผยแพร่แล้ว",
    emptyDescription: "ตอนที่เผยแพร่แล้วจะแสดงที่นี่",
    dateLabel: "เผยแพร่เมื่อ",
    dateSortLabel: "เผยแพร่ล่าสุด",
    icon: faBookOpen,
  },
};
const projectTitles = new Map<string, string>(scheduleProjects.map(({ id, title }) => [id, title]));
const publicationClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export default function WriterSchedule({ initialView, publishedEpisodeHrefs }: {
  initialView: ScheduleView;
  publishedEpisodeHrefs: Record<string, string>;
}) {
  const { items } = useWriterScheduleItems();
  const [tab, setTab] = useState<PublishingTab>(initialView.tab);
  const [overviewDay, setOverviewDay] = useState(initialView.date);
  const [projectId, setProjectId] = useState(initialView.project);
  const [sort, setSort] = useState<string>(initialView.sort);
  const [pageSize, setPageSize] = useState(initialView.pageSize);
  const [page, setPage] = useState(initialView.page);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [editingIds, setEditingIds] = useState<string[]>([]);
  const [date, setDate] = useState("2026-10-20");
  const [time, setTime] = useState("20:00");
  const [month, setMonth] = useState("2026-10-01");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [publishingItems, setPublishingItems] = useState<Publication[]>([]);
  const [publishError, setPublishError] = useState("");
  const publishDialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const statusTabsRef = useRef<HTMLDivElement>(null);
  const publicationTitleRef = useRef<HTMLHeadingElement>(null);
  const editingItems = items.filter(item => editingIds.includes(item.id));
  const isBatch = editingItems.length > 1;
  const [selected] = editingItems;
  const selectedProject = scheduleProjects.find(project => project.id === selected?.project);
  const closePanel = () => {
    setEditingIds([]);
    setError("");
    requestAnimationFrame(() => {
      const trigger = triggerRef.current;
      if (trigger?.isConnected && !trigger.disabled) trigger.focus();
      else statusTabsRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    });
  };
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && editingIds.length) closePanel();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [editingIds]);
  const scoped = items.filter(item => projectId === "all" || item.project === projectId);
  const counts = { ready: scoped.filter(item => item.status === "ready").length, scheduled: scoped.filter(item => item.status === "scheduled").length, published: scoped.filter(item => item.status === "published").length };
  const dateSortOrder = tab === "published" ? -1 : 1;
  const rows = scoped.filter(item => item.status === tab).sort((a, b) =>
    sort === "title" ? scheduleProjects.find(project => project.id === a.project)!.title.localeCompare(scheduleProjects.find(project => project.id === b.project)!.title, "th") || a.chapter - b.chapter :
    sort === "date" ? dateSortOrder * (a.date.localeCompare(b.date) || a.time.localeCompare(b.time)) :
    (b.updatedAt ?? b.date).localeCompare(a.updatedAt ?? a.date));
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visibleRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const checkedItems = tab === "ready" ? scoped.filter(item => item.status === "ready" && checkedIds.has(item.id)) : [];
  const checkedOnPage = visibleRows.filter(item => checkedIds.has(item.id)).length;
  const allPageChecked = visibleRows.length > 0 && checkedOnPage === visibleRows.length;
  const validDateTime = date >= scheduleWorkspaceToday && Number.isFinite(Date.parse(`${date}T${time}:00Z`));
  const batchPlan = isBatch && validDateTime ? planBatchSchedule(editingItems, items, date, time) : [];
  const view: ScheduleView = {
    tab: tab === "overview" ? "overview" : "published",
    date: overviewDay,
    project: projectId,
    sort: sort === "title" ? "title" : "date",
    pageSize,
    page: currentPage,
  };
  const publishedHref = (item: Publication) => {
    const episodeHref = publishedEpisodeHrefs[item.id];
    return episodeHref ? scheduleEpisodeHref(episodeHref, view) : publishedScheduleHref(item.id, view);
  };
  const cells = selected ? scheduleMonthDays(month) : [];
  const shiftMonth = (direction: number) => setMonth(shiftScheduleMonth(month, direction));
  const openEditor = (episodes: Publication[], trigger: HTMLButtonElement) => {
    const [item] = episodes;
    if (!item) return;
    triggerRef.current = trigger;
    const nextDate = item.status === "ready" ? "2026-10-20" : item.date;
    setEditingIds(episodes.map(episode => episode.id)); setDate(nextDate); setTime(item.time || "20:00"); setMonth(nextDate.slice(0, 7) + "-01"); setError(""); setNotice("");
    requestAnimationFrame(() => panelRef.current?.focus());
  };
  const openPanel = (item: Publication, trigger: HTMLButtonElement) => openEditor([item], trigger);
  const setChecked = (episodes: Publication[], checked: boolean) => {
    setCheckedIds(current => {
      const next = new Set(current);
      for (const episode of episodes) {
        if (checked) next.add(episode.id);
        else next.delete(episode.id);
      }
      return next;
    });
  };
  const openPublishDialog = (episodes: Publication[]) => {
    setPublishingItems(episodes);
    setPublishError("");
    publishDialogRef.current?.showModal();
  };
  const publishNow = () => {
    if (!publishingItems.length) return;
    if (!publishingItems.every(episode => items.some(item => item.id === episode.id && item.status === "ready"))) {
      setPublishError("สถานะของตอนที่เลือกเปลี่ยนแล้ว กรุณาปิดหน้าต่างแล้วเลือกรายการใหม่");
      return;
    }
    const parts = Object.fromEntries(publicationClock.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    const time = `${parts.hour}:${parts.minute}`;
    if (!saveScheduleUpdates(publishingItems.map(({ id }) => ({ id, date, time, status: "published" })))) {
      setPublishError("บันทึกการเผยแพร่ไม่ได้ กรุณาลองอีกครั้ง");
      return;
    }
    publishDialogRef.current?.close();
    setCheckedIds(new Set());
    setOverviewDay(date);
    setSort("date");
    setPage(1);
    setTab("published");
    setNotice(`เผยแพร่ ${publishingItems.length} ตอนแล้ว`);
    requestAnimationFrame(() => statusTabsRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus());
  };
  const save = () => {
    if (!selected) return;
    if (!validDateTime) { setError("กรุณาเลือกวันที่ตั้งแต่วันนี้ และระบุเวลาเผยแพร่"); return; }
    if (!isBatch && items.some(item => item.id !== selected.id && item.status === "scheduled" && item.project === selected.project && item.date === date && item.time === time)) { setError("เรื่องนี้มีตอนอื่นตั้งเวลาเดียวกันแล้ว กรุณาเลือกเวลาใหม่"); return; }
    const updates = isBatch ? batchPlan : [{ ...selected, date, time, status: "scheduled" as const }];
    if (!saveScheduleUpdates(updates)) {
      setError("บันทึกกำหนดการไม่ได้ กรุณาลองอีกครั้ง");
      return;
    }
    setChecked(updates, false);
    setNotice(isBatch
      ? `ตั้งเวลาเผยแพร่ ${updates.length} ตอนแล้ว ดูกำหนดการได้ที่แท็บรอเผยแพร่`
      : `ตั้งเวลาเผยแพร่ตอนที่ ${selected.chapter} วันที่ ${buddhistDate(date)} เวลา ${time} น. แล้ว`);
    closePanel();
    if (tab === "overview" && date !== overviewDay) {
      setOverviewDay(date);
      requestAnimationFrame(() => document.getElementById(`schedule-calendar-day-${date}`)?.focus());
    }
  };
  const timeOptions = [...new Set([...Array.from({ length: 96 }, (_, index) => `${String(Math.floor(index / 4)).padStart(2, "0")}:${String(index % 4 * 15).padStart(2, "0")}`), time])].sort();
  const changeProject = (project: string) => {
    setProjectId(project);
    setPage(1);
    setCheckedIds(new Set());
    setEditingIds([]);
    setError("");
  };
  const publicationList = tab === "overview" ? undefined : publicationLists[tab];
  const filters = (
    <div className={styles.filters}>
      <label>
        <Icon icon={faBookOpen} />
        <select className="ds-input" aria-label="เลือกเรื่อง" value={projectId} onChange={event => changeProject(event.target.value)}>
          <option value="all">เรื่องทั้งหมด</option>
          {scheduleProjects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
        </select>
      </label>
      {publicationList && <label>
        <Icon icon={faArrowDownWideShort} />
        <select className="ds-input" aria-label="เรียงลำดับตอน" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }}>
          <option value={tab === "ready" ? "updated" : "date"}>{publicationList.dateSortLabel}</option>
          <option value="title">เรียงตาม: ชื่อเรื่อง</option>
        </select>
      </label>}
    </div>
  );
  const pagination = (
    <div className={`ds-card ${styles.pagination}`}>
      <label>แสดง<select className="ds-input" aria-label="จำนวนรายการต่อหน้า" value={pageSize} onChange={event => { setPageSize(Number(event.target.value)); setPage(1); }}>{[10, 30, 50].map(value => <option key={value} value={value}>{value}</option>)}</select>รายการต่อหน้า</label>
      <span>{rows.length ? (currentPage - 1) * pageSize + 1 : 0} - {Math.min(currentPage * pageSize, rows.length)} จาก {rows.length} รายการ</span>
      <button type="button" aria-label="หน้าก่อนหน้า" disabled={currentPage === 1} onClick={() => { setPage(currentPage - 1); publicationTitleRef.current?.focus(); }}><Icon icon={faChevronLeft} /></button>
      <strong>{currentPage}</strong>
      <button type="button" aria-label="หน้าถัดไป" disabled={currentPage === pages} onClick={() => { setPage(currentPage + 1); publicationTitleRef.current?.focus(); }}><Icon icon={faChevronRight} /></button>
    </div>
  );

  return <main className={`${shell.stage} ${shell.overviewStage} ${shell.responsiveStage} ${styles.stage}`}><div className={`${shell.layout} ${shell.overviewLayout} ${shell.responsiveLayout}`}>
    <aside className={`ds-card ${shell.navigation} ${shell.overviewNavigation}`}><h2 className="text-ds-h3">Writer Studio</h2><WriterStudioNav active="schedule" /></aside>
    <div className={styles.center}>
      <header className={styles.heading}><Icon icon={faCalendarDays} /><div><h1>ตารางเผยแพร่</h1><p>จัดการวันเวลาเผยแพร่ตอนที่เขียนเสร็จแล้วได้อย่างง่ายดาย</p></div></header>
      <div className={`${styles.workspace} ${!selected ? styles.withoutPanel : ""}`}>
        <section className={styles.mainColumn} aria-label="รายการตอนสำหรับเผยแพร่">
          <div ref={statusTabsRef} className={styles.statusTabs} role="group" aria-label="สถานะการเผยแพร่">
            {publishingTabs.map(([id, label, icon]) => (
              <button key={id} type="button" aria-pressed={tab === id} className={tab === id ? styles.activeTab : ""} onClick={() => {
                setTab(id);
                if (id !== tab) {
                  setEditingIds([]);
                  setCheckedIds(new Set());
                  setError("");
                  setNotice("");
                }
                setSort(id === "ready" ? "updated" : "date");
                setPage(1);
              }}>
                <FontAwesomeIcon icon={icon} aria-hidden="true" className={styles.tabIcon} />
                <span className={styles.tabLabel}>{label}</span>
                {id !== "overview" && <span className={styles.tabCount}>{counts[id]}</span>}
              </button>
            ))}
          </div>
          {tab === "overview" && <p className={styles.helper}><Icon icon={faCircleInfo} />เลือกวันในปฏิทินเพื่อดูกำหนดการและประวัติการเผยแพร่</p>}
          <p className={styles.notice} role="status">{notice}</p>
          {tab !== "overview" && publicationList ? (
            <section className={styles.publicationList} aria-labelledby="publication-list-title">
              <div className={`ds-card ${styles.listControls}`}>
                <header className={styles.listHeader}>
                  <div>
                    <h2 ref={publicationTitleRef} id="publication-list-title" className="text-ds-h2" tabIndex={-1}>{publicationList.title}</h2>
                    <p className="text-ds-body-sm text-arn-muted">{publicationList.description}</p>
                  </div>
                  <span className="ds-chip shrink-0 px-ds-2">{counts[tab]} ตอน</span>
                </header>
                {filters}
                {tab === "ready" && visibleRows.length > 0 && (
                  <div className={styles.batchToolbar}>
                    <div className={styles.selectionSummary}>
                      <label className={styles.pageSelection}>
                        <input
                          type="checkbox"
                          checked={allPageChecked}
                          disabled={Boolean(selected)}
                          ref={input => { if (input) input.indeterminate = checkedOnPage > 0 && !allPageChecked; }}
                          onChange={event => setChecked(visibleRows, event.target.checked)}
                        />
                        เลือกทุกตอนในหน้านี้
                      </label>
                      <span className={styles.selectionCount} data-has-selection={checkedItems.length > 0} role="status">เลือกแล้ว {checkedItems.length} ตอน</span>
                    </div>
                    <div className={styles.batchActions} role="group" aria-label="จัดการตอนที่เลือก">
                      <button type="button" className="ds-button-secondary" aria-label="ตั้งเวลาตอนที่เลือก" disabled={!checkedItems.length || Boolean(selected)} onClick={event => openEditor(checkedItems, event.currentTarget)}>
                        <Icon icon={faCalendarCheck} />ตั้งเวลาที่เลือก
                      </button>
                      <button type="button" className="ds-button-primary" aria-label="เผยแพร่ตอนที่เลือกทันที" disabled={!checkedItems.length || Boolean(selected)} onClick={() => openPublishDialog(checkedItems)}>
                        <Icon icon={faBolt} />เผยแพร่ทันที
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {visibleRows.length > 0 ? (
                <ul className={styles.episodeList} role="list" aria-labelledby="publication-list-title">
                  {visibleRows.map(item => {
                    const project = scheduleProjects.find(project => project.id === item.project)!;
                    const actionLabel = `${project.title} ตอนที่ ${item.chapter}`;
                    const publicationTime = `${item.date}T${item.time}`;
                    const displayTime = tab === "ready" ? item.updatedAt ?? publicationTime : publicationTime;
                    const episodeContent = (
                      <>
                        <div className={styles.episodeCardBody}>
                          <Image src={project.cover} alt="" width={60} height={80} sizes="60px" />
                          <div className={styles.episodeInfo}>
                            <p className={styles.chapterNumber}>ตอนที่ {item.chapter}</p>
                            <h3 className="text-ds-body font-semibold">{item.title}</h3>
                            <p className="text-ds-body-sm text-arn-muted">{project.title}</p>
                          </div>
                          {tab === "ready" && <label className={styles.episodeSelection}>
                            <input type="checkbox" aria-label={`เลือก ${actionLabel}`} checked={checkedIds.has(item.id)} disabled={Boolean(selected)} onChange={event => setChecked([item], event.target.checked)} />
                          </label>}
                          {tab === "published" && <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" className={styles.episodeArrow} />}
                        </div>
                        <p className={styles.episodeDate} data-status={tab}>
                          <Icon icon={publicationList.icon} />
                          <span>{publicationList.dateLabel} <time dateTime={`${displayTime}+07:00`}>{buddhistDate(displayTime.slice(0, 10))} · {displayTime.slice(11, 16)} น.</time></span>
                        </p>
                      </>
                    );
                    if (tab === "published") {
                      return (
                        <li key={item.id}>
                          <Link className={`ds-card ${styles.episodeCard} ${styles.publishedCardLink}`} href={publishedHref(item)} aria-label={`เปิด ${actionLabel} · ${item.title}`}>
                            {episodeContent}
                          </Link>
                        </li>
                      );
                    }
                    const scheduleLabel = tab === "ready" ? "ตั้งเวลา" : "แก้ไขเวลา";
                    return (
                      <li key={item.id} className={`ds-card ${styles.episodeCard}`} data-selected={checkedIds.has(item.id) || editingIds.includes(item.id)}>
                        {episodeContent}
                        <div className={styles.episodeActions}>
                          <button type="button" className="ds-button-secondary" aria-label={`${scheduleLabel} ${actionLabel}`} disabled={isBatch} onClick={event => openPanel(item, event.currentTarget)}>
                            <Icon icon={faCalendarDays} />{scheduleLabel}
                          </button>
                          {tab === "ready" && (
                            <button type="button" className={`ds-button-secondary ${styles.episodeActionAccent}`} aria-label={`เผยแพร่ทันที ${actionLabel}`} disabled={Boolean(selected)} onClick={() => openPublishDialog([item])}>
                              <Icon icon={faBolt} />เผยแพร่ทันที
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className={`ds-card ${styles.empty}`}>
                  <Icon icon={publicationList.icon} />
                  <h3 className="text-ds-h3">{publicationList.emptyTitle}</h3>
                  {projectId === "all"
                    ? <p>{publicationList.emptyDescription}</p>
                    : <button type="button" className="ds-button-secondary min-h-11 px-ds-3" onClick={() => changeProject("all")}>ดูทุกเรื่อง</button>}
                </div>
              )}
              {rows.length > 10 && pagination}
            </section>
          ) : (
            <section className={styles.calendarPanel}>
              {filters}
              <WriterScheduleCalendar date={overviewDay} items={scoped} onOpen={openPanel} onSelect={day => { setOverviewDay(day); setEditingIds([]); setError(""); }} publishedHref={publishedHref} />
            </section>
          )}
        </section>
        {selected && selectedProject && <aside ref={panelRef} className={styles.publishPanel} aria-labelledby="publish-panel-title" tabIndex={-1}>
          <div className={styles.panelHeading}><h2 id="publish-panel-title"><Icon icon={faCalendarDays} />{isBatch ? `ตั้งเวลาเผยแพร่ ${editingItems.length} ตอน` : selected.status === "scheduled" ? "ปรับเวลาเผยแพร่" : "ตั้งเวลาเผยแพร่"}</h2><button type="button" aria-label="ปิดแผงตั้งเวลาเผยแพร่" onClick={closePanel}><Icon icon={faXmark} /></button></div>
          {!isBatch && (
            <div className={styles.selectedBook}>
              <Image src={selectedProject.cover} alt="" width={60} height={72} sizes="60px" />
              <div><strong>{selectedProject.title}</strong><p>ตอนที่ {selected.chapter} · {selected.title}</p></div>
            </div>
          )}
          <label className={styles.fieldLabel}>วันที่เผยแพร่</label>
          <div className={styles.datePicker}><div className={styles.monthHeading}><button type="button" aria-label="เดือนก่อนหน้า" onClick={() => shiftMonth(-1)}><Icon icon={faChevronLeft} /></button><strong>{buddhistDate(month, true)}</strong><button type="button" aria-label="เดือนถัดไป" onClick={() => shiftMonth(1)}><Icon icon={faChevronRight} /></button></div><div className={styles.dateGrid}>{["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map(day => <span className={styles.weekday} key={day}>{day}</span>)}{cells.map(day => <button key={day} type="button" disabled={day < scheduleWorkspaceToday} aria-label={`เลือกวันที่ ${buddhistDate(day)}`} aria-pressed={date === day} className={`${day.slice(0, 7) !== month.slice(0, 7) ? styles.outsideMonth : ""} ${date === day ? styles.selectedDay : ""}`} onClick={() => { setDate(day); setMonth(day.slice(0, 7) + "-01"); setError(""); }}>{parseDay(day).getUTCDate()}</button>)}</div></div>
          <label className={styles.fieldLabel} htmlFor="publication-time">{isBatch ? "เวลาเริ่มเผยแพร่" : "เวลาเผยแพร่"}</label><div className={styles.timePicker}><Icon icon={faClock} /><select id="publication-time" className="ds-input" value={time} onChange={event => { setTime(event.target.value); setError(""); }}>{timeOptions.map(value => <option key={value} value={value}>{value} น.</option>)}</select></div>
          <p className={styles.timezone}><Icon icon={faCircleInfo} />เวลาในเขตประเทศไทย (UTC+7)</p>
          {isBatch && (
            <section aria-labelledby="schedule-batch-preview" className={styles.batchPreview}>
              <h3 id="schedule-batch-preview" className="text-ds-body-sm font-semibold">กำหนดการของตอนที่เลือก</h3>
              <p>ตอนของเรื่องเดียวกันจะเรียงตามเลขตอน เว้นอย่างน้อย {batchScheduleStepMinutes} นาที และข้ามช่วงเวลาที่มีตอนอื่นอยู่แล้ว</p>
              <ul className="ds-focus" tabIndex={0} aria-label="วันและเวลาเผยแพร่ของแต่ละตอน">
                {batchPlan.map(item => (
                  <li key={item.id}>
                    <strong>{projectTitles.get(item.project)} · ตอนที่ {item.chapter}</strong>
                    <time dateTime={`${item.date}T${item.time}:00+07:00`}>{buddhistDate(item.date)} · {item.time} น.</time>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.panelActions}><button type="button" className="ds-button-secondary" onClick={closePanel}>ยกเลิก</button><button type="button" className="ds-button-primary" onClick={save}><Icon icon={faCalendarCheck} />ยืนยันกำหนดเวลา</button></div>
        </aside>}
      </div>
    </div>
  </div>
    <dialog ref={publishDialogRef} className={styles.dialog} aria-labelledby="publish-now-title">
      <form onSubmit={event => { event.preventDefault(); publishNow(); }}>
        <div className={styles.dialogHeading}>
          <h2 id="publish-now-title" className="text-ds-h2">เผยแพร่ทันที {publishingItems.length} ตอน</h2>
        </div>
        <p className="text-ds-body-sm text-arn-muted">ตอนต่อไปนี้จะเผยแพร่ทันทีเมื่อยืนยัน</p>
        <ul className={styles.publishList}>
          {publishingItems.map(item => <li key={item.id}>{projectTitles.get(item.project)} · ตอนที่ {item.chapter} · {item.title}</li>)}
        </ul>
        {publishError && <p className={styles.error} role="alert">{publishError}</p>}
        <div className={styles.dialogActions}>
          <button type="button" autoFocus className="ds-button-secondary min-h-11 px-ds-4" onClick={() => publishDialogRef.current?.close()}>ยกเลิก</button>
          <button type="submit" className="ds-button-primary min-h-11 gap-ds-2 px-ds-4"><Icon icon={faBolt} />ยืนยันเผยแพร่ทันที</button>
        </div>
      </form>
    </dialog>
  </main>;
}

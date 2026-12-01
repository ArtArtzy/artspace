"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faFolderOpen, faChartSimple, faCalendarDays, faPen, faBookOpen, faFileLines, faPlus, faCircleCheck, faPause, faChevronRight, faFloppyDisk, faImage, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import BookTitleIcons, { getBookTitleIconLabel } from "@/components/BookTitleIcons";
import { findDraftWriter, getWriterIdentities, subscribePostingIdentity, writerIdentities, type WriterIdentity } from "@/data/reader-profile";
import { assignWriterDraftPenName, countWrittenWriterChapters, readManagedPreviewProjects, readWriterDrafts, subscribeWriterDrafts, untitledWriterDraft, type WriterDraft } from "@/data/writer-drafts";
import { countPublishedChapters } from "@/data/writer-chapter-publications";
import { hasFanficSource } from "@/data/writer-fanfic-title";
import { previewWriterProjects, previewWriterStoryDetails, writerProjectHref, writerProjectStatusLabels, type WriterProject, type WriterProjectStatus } from "@/data/writer-projects";
import WriterStudioNav from "./WriterStudioNav";
import WriterQuickCreate from "./WriterQuickCreate";
import shell from "./WriterStudioShell.module.css";
import styles from "./WriterProjects.module.css";

const statuses: { id: "all" | WriterProjectStatus; label: string; icon: IconDefinition }[] = [
  { id: "all", label: "ทั้งหมด", icon: faBookOpen },
  { id: "writing", label: writerProjectStatusLabels.writing, icon: faPen },
  { id: "draft", label: writerProjectStatusLabels.draft, icon: faFileLines },
  { id: "paused", label: writerProjectStatusLabels.paused, icon: faPause },
  { id: "finished", label: writerProjectStatusLabels.finished, icon: faCircleCheck },
  { id: "published", label: writerProjectStatusLabels.published, icon: faChartSimple },
];
const filterStatuses = statuses.filter(({ id }) => id !== "published");
const currentDrafts: Record<string, { chapter: number; updated: string }> = {
  moon: { chapter: 20, updated: "2 ชั่วโมงที่แล้ว" }, summer: { chapter: 14, updated: "3 วันที่แล้ว" },
  lemon: { chapter: 5, updated: "1 สัปดาห์ที่แล้ว" },
};
function Icon({ icon }: { icon: IconDefinition }) { return <FontAwesomeIcon icon={icon} aria-hidden="true" className={styles.icon} />; }
type StudioProject = WriterProject & Partial<Pick<WriterDraft, "penName" | "coverIsAi" | "mode" | "format">> & { draftDetails?: Pick<WriterDraft, "category" | "bookRating"> };

export default function WriterProjects() {
  const [localProjects, setLocalProjects] = useState<StudioProject[]>([]);
  const [sampleProjects, setSampleProjects] = useState<StudioProject[]>(() => previewWriterProjects.map((project) => {
    const story = previewWriterStoryDetails.get(project.id);
    return { ...project, mode: story?.mode, format: story?.format, coverIsAi: story?.coverIsAi };
  }));
  const [writers, setWriters] = useState<WriterIdentity[]>(writerIdentities);
  useEffect(() => {
    const syncWriters = () => setWriters(getWriterIdentities());
    syncWriters();
    return subscribePostingIdentity(syncWriters);
  }, []);
  useEffect(() => {
    const syncDrafts = () => {
      try {
        setSampleProjects(readManagedPreviewProjects());
        setLocalProjects(readWriterDrafts().map((draft) => {
          const chapters = countWrittenWriterChapters(draft, 0);
          return {
            id: draft.id,
            title: draft.title,
            penNameId: draft.penNameId,
            penName: typeof draft.penName === "string" ? draft.penName.trim() : undefined,
            description: draft.description,
            cover: draft.cover,
            coverIsAi: draft.coverIsAi,
            mode: draft.mode,
            format: draft.format,
            status: chapters ? "writing" : "draft",
            draftDetails: { category: draft.category, bookRating: draft.bookRating },
            tags: [...new Set([draft.category, ...draft.secondaryCategories, draft.mode === "cartoon" ? "การ์ตูน" : draft.mode === "fanfic" ? "แฟนฟิค" : draft.format === "chat" ? "นิยายแชท" : "นิยาย", ...draft.tags])],
            chapters,
            published: countPublishedChapters(0, draft.chapterPublications, Date.now()),
          };
        }));
      } catch { /* Existing preview stories remain available if storage is unavailable. */ }
    };
    syncDrafts();
    return subscribeWriterDrafts(syncDrafts);
  }, []);
  const allProjects: StudioProject[] = [...localProjects, ...sampleProjects];
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("updated");
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [penNameError, setPenNameError] = useState<{ id: string; message: string } | null>(null);

  function savePenName(event: FormEvent<HTMLFormElement>, draftId: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const writerId = new FormData(form).get("penNameId");
    const writer = getWriterIdentities().find(({ id }) => id === writerId);
    if (!writer) {
      setPenNameError({ id: draftId, message: "กรุณาเลือกนามปากกาที่มีอยู่" });
      return;
    }
    const projectLink = form.closest("article")?.querySelector<HTMLAnchorElement>(`.${styles.projectLink}`);
    try {
      assignWriterDraftPenName(draftId, writer);
      setPenNameError(null);
      requestAnimationFrame(() => projectLink?.focus());
    } catch {
      setPenNameError({ id: draftId, message: "บันทึกนามปากกาไม่สำเร็จ กรุณาลองอีกครั้ง" });
    }
  }
  const count = (value: string) => allProjects.filter(p => value === "all" || p.status === value).length;
  const filtered = allProjects.filter(project => filter === "all" || project.status === filter);
  if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title, "th"));
  if (sort === "chapters") filtered.sort((a, b) => b.chapters - a.chapters);
  return <main className={`${shell.stage} ${shell.overviewStage} ${shell.responsiveStage} ${styles.stage}`}><div className={`${shell.layout} ${shell.overviewLayout} ${shell.responsiveLayout}`}>
    <aside className={`ds-card ${shell.navigation} ${shell.overviewNavigation}`}><h2 className="text-ds-h3">Writer Studio</h2><WriterStudioNav active="projects" /></aside>
    <div className={styles.center}>
      <header className={styles.heading}><Icon icon={faFolderOpen} /><div><h1 className="text-ds-h1">เรื่องของฉัน</h1><p className="text-ds-body-sm">พื้นที่สำหรับจัดการผลงานและติดตามความคืบหน้าของเรื่องที่คุณสร้างขึ้น</p></div><button type="button" className="ds-button-primary" aria-haspopup="dialog" onClick={() => setQuickCreateOpen(true)}><Icon icon={faPlus} />สร้างเรื่องใหม่</button></header>
      <section aria-label="รายการเรื่อง"><div className={styles.controls}>
        <div className={styles.filters}>{filterStatuses.map(({ id, label }) => <button type="button" key={id} aria-pressed={filter === id} className={filter === id ? styles.selected : ""} onClick={() => setFilter(id)}>{label}<span>{count(id)}</span></button>)}</div>
        <div className={styles.toolbar}>
          <label className={styles.mobileFilter}>
            สถานะ
            <select className="ds-input" value={filter} onChange={event => setFilter(event.target.value)}>
              {filterStatuses.map(({ id, label }) => <option key={id} value={id}>{label} ({count(id)})</option>)}
            </select>
          </label>
          <label className={styles.sortField}>
            <span>เรียงตาม</span>
            <select aria-label="เรียงลำดับเรื่อง" className={`ds-input ${styles.sort}`} value={sort} onChange={event => setSort(event.target.value)}>
              <option value="updated">ล่าสุด</option>
              <option value="title">ชื่อเรื่อง</option>
              <option value="chapters">จำนวนตอน</option>
            </select>
          </label>
        </div>
      </div>
      <p aria-live="polite" className={styles.resultCount}>{filtered.length} เรื่อง</p>
      <div className={styles.projects}>
        {filtered.map(p => {
          const status = statuses.find(s => s.id === p.status)!;
          const penName = findDraftWriter(p, writers)?.name || p.penName;
          const titleIconLabel = getBookTitleIconLabel(p);
          const missingCoverDisclosure = Boolean(p.cover) && p.coverIsAi === undefined;
          const missingFields = p.draftDetails ? [
            (!p.title.trim() || p.title === untitledWriterDraft) && "ชื่อเรื่อง",
            p.mode === "fanfic" && !hasFanficSource(p.title) && "ต้นแบบแฟนฟิค",
            !penName && "นามปากกา",
            !p.cover && "ภาพปก",
            missingCoverDisclosure && "ระบุว่าปกสร้างด้วย AI หรือไม่",
            !p.draftDetails.category && "หมวดหลัก",
            !p.draftDetails.bookRating && "เรตเนื้อหา",
          ].filter(Boolean) : [];
          return <article className={`ds-card ${styles.project} ${styles[p.status]}`} key={p.id}>
          <div className={styles.projectBody}>
            {p.cover ? <Image className={styles.cover} src={p.cover} alt={`ปก ${p.title}`} width={100} height={140} sizes="(max-width: 767px) 76px, 96px" unoptimized={p.cover.startsWith("data:")} /> : (
              <div className={`${styles.cover} flex flex-col items-center justify-center gap-ds-2 border border-dashed border-arn-border-strong bg-arn-raised p-ds-2 text-center text-ds-body-sm font-medium text-arn-text`}>
                <FontAwesomeIcon icon={faImage} className="h-6 w-6 text-arn-muted" aria-hidden="true" />
                <span>ยังไม่มีปก</span>
              </div>
            )}
            <div className={styles.projectText}><span className={styles.badge}>{p.status === "finished" ? "เขียนจบแล้ว" : status.label}</span><h2 className="text-ds-h3" aria-label={titleIconLabel ? `${p.title} · ${titleIconLabel}` : undefined}>
              <Link aria-label={`จัดการเรื่อง ${p.title}`} className={styles.projectLink} href={writerProjectHref(p.id)}>
                <span><BookTitleIcons mode={p.mode} format={p.format} />{p.title}</span>
                <Icon icon={faChevronRight} />
              </Link>
            </h2><div className={styles.penNameRow}>
            {penName ? <span className="ds-chip max-w-full break-words"><span className="sr-only">นามปากกา </span>{penName}</span> : (
              <form className="grid w-full gap-ds-2" onSubmit={event => savePenName(event, p.id)}>
                {writers.length ? <div className="flex min-w-0 items-center gap-ds-2">
                  <select name="penNameId" required defaultValue="" aria-label={`นามปากกาสำหรับ ${p.title}`} className="ds-input min-h-11 min-w-0 flex-1 px-ds-2 text-ds-body-sm">
                    <option value="">เลือกนามปากกา</option>
                    {writers.map(writer => <option key={writer.id} value={writer.id}>{writer.name}</option>)}
                  </select>
                  <button type="submit" className="ds-button-primary h-11 w-11 shrink-0" aria-label="บันทึกนามปากกา" title="บันทึกนามปากกา">
                    <Icon icon={faFloppyDisk} />
                  </button>
                </div> : <Link href="/profile#profile-pen-names" className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm">สร้างนามปากกา</Link>}
                {penNameError?.id === p.id && <p role="alert" className="text-ds-body-sm">{penNameError.message}</p>}
              </form>
            )}
          </div><p className={styles.chapterCount}><Icon icon={faBookOpen} /> {p.chapters} ตอน{p.chapters > 0 && ` · ${p.published >= p.chapters ? "เผยแพร่ครบแล้ว" : `เผยแพร่แล้ว ${p.published} ตอน`}`}</p>
            {!p.draftDetails && missingCoverDisclosure && <div className="mt-ds-1 flex items-start gap-ds-1 text-ds-caption text-[var(--arn-status-warning)]"><Icon icon={faTriangleExclamation} /> ระบุว่าปกสร้างด้วย AI หรือไม่</div>}
          </div></div>
          <div className={styles.stateStack}>
            {missingFields.length > 0 ? (
              <div className={`${styles.statePanel} text-[var(--arn-status-warning)]`}>
                <FontAwesomeIcon icon={faTriangleExclamation} className="h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <strong>ข้อมูลจำเป็นยังไม่ครบ</strong>
                  <p>{missingFields.join(" · ")}</p>
                </div>
              </div>
            ) : p.status === "finished" ? <>
              <div className={styles.statePanel}><span className={styles.stateIcon}><Icon icon={faCircleCheck} /></span><div><strong>{p.published >= p.chapters ? "เผยแพร่ครบแล้ว" : "เขียนจบแล้ว"}</strong>{p.published >= p.chapters && <p>เผยแพร่ครบทั้ง {p.chapters} ตอน เมื่อ 10 ม.ค. 2026</p>}</div></div>
              {p.published < p.chapters && <div className={styles.publicationRow}><span className={styles.stateIcon}><Icon icon={faCalendarDays} /></span>{p.schedule ? <Link href="/write/schedule">เผยแพร่ถัดไป {p.schedule.date} · {p.schedule.time} น.</Link> : <span>เผยแพร่ถัดไป: ยังไม่ได้กำหนด</span>}</div>}
            </> : currentDrafts[p.id] ? <>
              <div className={styles.writingRow}><span className={styles.stateIcon}><Icon icon={faPen} /></span><strong>กำลังเขียนตอนที่ {currentDrafts[p.id].chapter}</strong><span className={styles.updated}>{currentDrafts[p.id].updated.replace("ชั่วโมง", "ชม.")}</span></div>
              <div className={styles.publicationRow}><span className={styles.stateIcon}><Icon icon={faCalendarDays} /></span>{p.schedule ? <Link href="/write/schedule">เผยแพร่ถัดไป {p.schedule.date} · {p.schedule.time} น.</Link> : <span>เผยแพร่ถัดไป: ยังไม่ได้กำหนด</span>}</div>
            </> : <div className={styles.statePanel}>
              <span className={styles.stateIcon}><Icon icon={p.status === "draft" ? faPlus : status.icon} /></span>
              <div>{p.status === "draft" ? <><strong>ยังไม่มีตอน</strong><p>เริ่มเขียนตอนแรกเพื่อเริ่มเรื่องราว</p></> : p.status === "paused" ? <><strong>พักเขียนตั้งแต่ 12 ก.ย. 2026</strong><p>คุณสามารถกลับมาเขียนต่อได้ทุกเมื่อ</p></> : p.status === "writing" ? <><strong>กำลังเขียน</strong><p>มีร่างที่ยังไม่เผยแพร่ {p.chapters - p.published} ตอน</p></> : <><strong>เผยแพร่ครบแล้ว</strong><p>เผยแพร่ครบทั้ง {p.chapters} ตอน เมื่อ 10 ม.ค. 2026</p></>}</div>
            </div>}
          </div>
        </article>; })}
      </div>{filtered.length === 0 && (
        <div className={`ds-card ${styles.empty}`} role="status">
          <Icon icon={faFolderOpen} />
          <h2 className="text-ds-h3">{filter === "all" ? "ยังไม่มีเรื่อง" : "ไม่มีเรื่องในสถานะที่เลือก"}</h2>
          {filter !== "all" && <button type="button" className="ds-button-secondary" onClick={() => setFilter("all")}>แสดงเรื่องทั้งหมด</button>}
        </div>
      )}</section>
    </div>
  </div>{quickCreateOpen && <WriterQuickCreate writers={writers} onClose={() => setQuickCreateOpen(false)} onCreated={() => setFilter("all")} />}</main>;
}

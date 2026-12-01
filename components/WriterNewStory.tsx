"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBookOpen, faChevronDown, faImage, faXmark, faPen, faPlus, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import CompactPageHeader from "@/components/CompactPageHeader";
import BookTitleIcons, { getBookTitleIconLabel } from "@/components/BookTitleIcons";
import { bookRatings, readBookRating, type BookRating } from "@/data/bookRatings";
import { findDraftWriter, getWriterIdentities, maxPenNameLength, readPostingIdentityId, saveWriterPenName, writerIdentities } from "@/data/reader-profile";
import { maxSecondaryCategories, normalizeSecondaryCategories } from "@/data/storyCategories";
import { readManagedWriterStory, readWriterDrafts, saveWriterDraft, untitledWriterDraft, type WriterDraft } from "@/data/writer-drafts";
import { fanficTitleHelp, hasFanficSource } from "@/data/writer-fanfic-title";
import { writerProjectHref } from "@/data/writer-projects";
import WriterDraftDangerZone from "./WriterDraftDangerZone";
import { writerStoryFormats, writerStoryTypes } from "./writerStoryOptions";
import styles from "./WriterNewStory.module.css";

const categories = ["โรแมนติก", "แฟนตาซี", "ผจญภัย", "ดราม่า", "ลึกลับ / สืบสวน", "สยองขวัญ", "จีนโบราณ", "ย้อนยุค / พีเรียด", "ไซไฟ", "ชีวิตประจำวัน", "อื่น ๆ"];

export default function WriterNewStory({ draftId }: { draftId?: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const coverUploadButton = useRef<HTMLButtonElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<WriterDraft["mode"]>("novel");
  const [format, setFormat] = useState<NonNullable<WriterDraft["format"]>>("prose");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [bookRating, setBookRating] = useState<BookRating>();
  const [allowScreenshots, setAllowScreenshots] = useState(true);
  const [allowReaderComments, setAllowReaderComments] = useState(true);
  const [showRatingHelp, setShowRatingHelp] = useState(false);
  const [secondaryCategories, setSecondaryCategories] = useState<string[]>([]);
  const [cover, setCover] = useState("");
  const [coverIsAi, setCoverIsAi] = useState<boolean>();
  const [coverName, setCoverName] = useState("");
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [existingDraft, setExistingDraft] = useState<WriterDraft>();
  const [draftUnavailable, setDraftUnavailable] = useState(false);
  const [penNames, setPenNames] = useState<string[]>([]);
  const [penName, setPenName] = useState("");
  const [addingPenName, setAddingPenName] = useState(false);
  const [newPenName, setNewPenName] = useState("");
  const [penNameError, setPenNameError] = useState("");
  const penNameSelect = useRef<HTMLSelectElement>(null);
  const penNameIds = useRef(new Map<string, string>());
  const availableSecondaryCategories = categories.filter((item) => item !== category && !secondaryCategories.includes(item));
  const heading = draftId ? "แก้ไขข้อมูลเรื่อง" : "สร้างเรื่องใหม่";
  const backHref = draftId ? writerProjectHref(draftId) : "/write/projects";
  const titleIconLabel = existingDraft ? getBookTitleIconLabel(existingDraft) : "";
  const isFanfic = (existingDraft?.mode ?? mode) === "fanfic";
  const titleDescription = [titleIconLabel && "story-title-kind", isFanfic && "story-title-help"].filter(Boolean).join(" ");

  useEffect(() => {
    try {
      const profiles = getWriterIdentities();
      penNameIds.current = new Map(profiles.map(({ id, name }) => [name, id]));
      const activeId = readPostingIdentityId();
      const active = profiles.find(({ id }) => id === activeId);
      const drafts = readWriterDrafts();
      const draftNames = drafts.flatMap((draft) => {
        const name = findDraftWriter(draft, profiles)?.name ?? draft.penName;
        return typeof name === "string" && name.trim() ? [name] : [];
      });
      const available = [...new Set([...profiles.map(({ name }) => name), ...draftNames])];
      setPenNames(available);
      if (draftId) {
        const draft = readManagedWriterStory(draftId);
        if (!draft) { setDraftUnavailable(true); return; }
        setExistingDraft(draft);
        setTitle(draft.title === untitledWriterDraft ? "" : draft.title);
        setDescription(draft.description);
        setCategory(draft.category);
        setBookRating(draft.bookRating);
        setAllowScreenshots(draft.allowScreenshots ?? true);
        setAllowReaderComments(draft.allowReaderComments ?? true);
        setSecondaryCategories(draft.secondaryCategories);
        setCover(draft.cover);
        setCoverIsAi(draft.coverIsAi);
        setTags(draft.tags);
        setPenName(findDraftWriter(draft, profiles)?.name ?? (typeof draft.penName === "string" ? draft.penName : ""));
        return;
      }
      const customProfile = profiles.find(profile => !writerIdentities.some(writer => writer.id === profile.id));
      setPenName(active?.name ?? customProfile?.name ?? draftNames[0] ?? "");
    } catch { if (draftId) setDraftUnavailable(true); }
  }, [draftId]);

  function addPenName() {
    const name = newPenName.trim();
    if (!name) { setPenNameError("กรุณากรอกนามปากกา"); return; }
    try {
      const saved = saveWriterPenName(name);
      const profile = getWriterIdentities().find(({ name }) => name === saved.name);
      if (profile) penNameIds.current.set(saved.name, profile.id);
      setPenNames((current) => [...new Set([...current, saved.name])]);
      setPenName(saved.name);
      setNewPenName("");
      setPenNameError("");
      setAddingPenName(false);
      penNameSelect.current?.focus();
    } catch {
      setPenNameError("บันทึกนามปากกาไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  function addTags(value: string) {
    const next = value.split(",").map((tag) => tag.trim().replace(/^#/, "").slice(0, 40)).filter(Boolean);
    setTags((current) => [...new Set([...current, ...next])].slice(0, 10));
    setTagInput("");
  }

  function tagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if ((event.key === "Enter" || event.key === ",") && !event.nativeEvent.isComposing) {
      event.preventDefault();
      addTags(tagInput);
    }
  }

  function uploadCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setCoverError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setCoverError("กรุณาเลือกไฟล์ JPG, PNG หรือ WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCoverError("กรุณาเลือกภาพขนาดไม่เกิน 5 MB");
      return;
    }
    setCoverLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const source = String(reader.result);
      const image = new window.Image();
      image.onload = () => {
        // Keep local draft covers small enough for browser storage.
        const ratio = Math.min(1, 800 / image.width, 1200 / image.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);
        const context = canvas.getContext("2d");
        if (!context) { setCoverError("ไม่สามารถอ่านภาพได้ กรุณาลองใหม่"); setCoverLoading(false); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const nextCover = canvas.toDataURL("image/webp", 0.82);
        if (nextCover !== cover) setCoverIsAi(undefined);
        setCover(nextCover);
        setCoverName(file.name);
        setCoverLoading(false);
      };
      image.onerror = () => { setCoverError("ไม่สามารถอ่านภาพได้ กรุณาเลือกไฟล์อื่น"); setCoverLoading(false); };
      image.src = source;
    };
    reader.onerror = () => { setCoverError("ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่"); setCoverLoading(false); };
    reader.readAsDataURL(file);
  }

  function createStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!penName) { setError("กรุณาเลือกหรือสร้างนามปากกาก่อน"); penNameSelect.current?.focus(); return; }
    if (!title.trim() || title.trim() === untitledWriterDraft) { setError("กรุณากรอกชื่อเรื่อง"); titleInput.current?.focus(); return; }
    if (isFanfic && !hasFanficSource(title)) { setError(fanficTitleHelp); titleInput.current?.focus(); return; }
    if (existingDraft && !cover) {
      setCoverError("กรุณาอัปโหลดภาพปกก่อนบันทึก");
      coverUploadButton.current?.focus();
      return;
    }
    setSaving(true);
    setError("");
    try {
      const pendingTags = tagInput.split(",").map((tag) => tag.trim().replace(/^#/, "").slice(0, 40)).filter(Boolean);
      const penNameId = penNameIds.current.get(penName);
      const draft = { id: existingDraft?.id ?? crypto.randomUUID(), title: title.trim(), penName, penNameId, description: description.trim(), category, bookRating, secondaryCategories, cover, coverIsAi, allowScreenshots, allowReaderComments, tags: [...new Set([...tags, ...pendingTags])].slice(0, 10), createdAt: existingDraft?.createdAt ?? new Date().toISOString() };
      const storyType = existingDraft ?? (mode === "cartoon" ? { mode } : { mode, format });
      saveWriterDraft({ ...storyType, ...draft }, Boolean(existingDraft));
      router.push(backHref);
    } catch {
      setError("บันทึกเรื่องไม่สำเร็จ พื้นที่เก็บข้อมูลอาจเต็ม ลองใช้ภาพปกที่เล็กลงแล้วสร้างอีกครั้ง");
      setSaving(false);
    }
  }

  return <div className={styles.page}>
    <CompactPageHeader backHref={backHref} backLabel={draftId ? "กลับไปหน้าจัดการเรื่อง" : "กลับ Writer Studio"} brandHref="/write/projects" context="Writer Studio" title={heading} sticky />

    <main className={styles.main}>
      <nav className={styles.breadcrumb} aria-label="เส้นทางหน้า"><Link href={backHref}>{draftId ? "จัดการเรื่อง" : "Writer Studio"}</Link><span aria-hidden="true">/</span><span aria-current="page">{heading}</span></nav>
      <header className={styles.heading}><FontAwesomeIcon icon={faBookOpen} aria-hidden="true" /><div><h1 className="text-ds-h2">{heading}</h1><p className="text-ds-body-sm">{draftId ? "จัดการหมวดหมู่ ภาพปก และรายละเอียดของเรื่อง" : "เริ่มต้นเรื่องใหม่ของคุณ แล้วเติมรายละเอียดของฉบับร่างภายหลังได้"}</p></div></header>

      {draftId && !existingDraft ? <p className="text-ds-body-sm text-arn-muted" role="status">{draftUnavailable ? "ไม่พบเรื่องนี้" : "กำลังโหลดข้อมูลเรื่อง…"}</p> : <form onSubmit={createStory} className={styles.form}>
        {existingDraft ? <dl className="grid gap-ds-2">
          <div className={styles.field}>
            <dt className="self-center text-ds-body font-medium">ประเภทเรื่อง</dt>
            <dd><span className="ds-chip px-ds-3 text-ds-body-sm">{writerStoryTypes.find(item => item.id === existingDraft.mode)?.title}</span></dd>
          </div>
          {existingDraft.mode !== "cartoon" && <div className={styles.field}>
            <dt className="self-center text-ds-body font-medium">รูปแบบการเล่าเรื่อง</dt>
            <dd><span className="ds-chip px-ds-3 text-ds-body-sm">{writerStoryFormats.find(item => item.id === existingDraft.format)?.title}</span></dd>
          </div>}
        </dl> : <>
        <fieldset className={styles.formatField}>
          <legend>ประเภทเรื่อง <span className={styles.required}>*</span></legend>
          <div className={`grid grid-cols-3 gap-ds-2 ${styles.storyTypes}`}>
            {writerStoryTypes.map((item) => (
              <label key={item.id} className={styles.format}>
                <input type="radio" name="mode" value={item.id} checked={mode === item.id} onChange={() => setMode(item.id)} />
                <FontAwesomeIcon icon={item.icon} aria-hidden="true" className={styles.formatIcon} />
                <span className={styles.formatCopy}><strong>{item.title}</strong></span>
              </label>
            ))}
          </div>
        </fieldset>
        {mode !== "cartoon" && <fieldset className={styles.formatField}><legend>รูปแบบการเล่าเรื่อง <span className={styles.required}>*</span></legend><div className={styles.formats}>{writerStoryFormats.map((item) => <label key={item.id} className={styles.format}>
          <input type="radio" name="format" value={item.id} checked={format === item.id} onChange={() => setFormat(item.id)} />
          <FontAwesomeIcon icon={item.icon} aria-hidden="true" className={styles.formatIcon} />
          <span className={styles.formatCopy}><strong>{item.title}</strong><small>{item.description}</small></span>
          <span className={`${styles.formatPreview} ${item.id === "chat" ? styles.chatPreview : ""}`} aria-hidden="true"><i /><i /><i /></span>
        </label>)}</div></fieldset>}
        </>}

        <div className={styles.field}>
          <label htmlFor="story-pen-name">นามปากกา <span className={styles.required}>*</span></label>
          <div>
            <div className={styles.penNameRow}>
              <div className={`${styles.select} ${styles.penNameSelect}`}>
                <FontAwesomeIcon icon={faPen} aria-hidden="true" className={styles.penIcon} />
                <select ref={penNameSelect} id="story-pen-name" className={`ds-input ${styles.input}`} required value={penName} onChange={(event) => setPenName(event.target.value)}><option value="">เลือกนามปากกา</option>{penNames.map((name) => <option key={name} value={name}>{name}</option>)}</select>
                <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
              </div>
              <button type="button" className={styles.addPenName} onClick={() => { setAddingPenName(true); setPenNameError(""); }} aria-expanded={addingPenName} aria-controls="new-pen-name-panel"><FontAwesomeIcon icon={faPlus} aria-hidden="true" /> สร้างนามปากกาใหม่</button>
            </div>
            {addingPenName && <div id="new-pen-name-panel" className={styles.newPenNamePanel}>
              <label htmlFor="new-pen-name">นามปากกาใหม่</label>
              <div className={styles.newPenNameRow}>
                <input id="new-pen-name" className={`ds-input ${styles.input}`} autoFocus placeholder="กรอกนามปากกาที่ต้องการใช้" maxLength={maxPenNameLength} value={newPenName} onChange={(event) => setNewPenName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); addPenName(); } }} />
                <button type="button" className={`ds-button-primary ${styles.penNameSave}`} onClick={addPenName}>เพิ่ม</button>
                <button type="button" className={styles.penNameClose} aria-label="ยกเลิกการเพิ่มนามปากกา" onClick={() => { setAddingPenName(false); setPenNameError(""); penNameSelect.current?.focus(); }}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button>
              </div>
              {penNameError && <p className={styles.error} role="alert">{penNameError}</p>}
            </div>}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="story-title">ชื่อเรื่อง <span className={styles.required}>*</span></label>
          <div>
            <div className={titleIconLabel ? `ds-input ${styles.titleWithIcons}` : undefined}>
              {titleIconLabel && <>
                <span className="inline-flex shrink-0 items-center pl-ds-3" title={titleIconLabel}>
                  <BookTitleIcons mode={existingDraft?.mode} format={existingDraft?.format} />
                </span>
                <span id="story-title-kind" className="sr-only">{titleIconLabel}</span>
              </>}
              <input ref={titleInput} id="story-title" className={`${styles.input} ${titleIconLabel ? "" : "ds-input"}`} aria-describedby={titleDescription || undefined} placeholder="ตั้งชื่อเรื่องของคุณ..." value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={150} />
            </div>
            {isFanfic && <p id="story-title-help" className="mt-ds-1 text-ds-caption text-arn-muted">{fanficTitleHelp}</p>}
          </div>
        </div>
        <div className={styles.field}><label htmlFor="story-description">คำโปรย</label><div className={styles.description}><textarea id="story-description" className={`ds-input ${styles.input}`} placeholder="แนะนำเรื่องราวของคุณสั้น ๆ เพื่อดึงดูดผู้อ่าน..." value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} rows={4} aria-describedby="description-count" /><span id="description-count" className={styles.counter}>{description.length}/500</span></div></div>
        <div className={styles.field}><span id="cover-label" className={styles.label}>ภาพปก{existingDraft && <span className={styles.required} aria-hidden="true"> *</span>}</span><div><div className={styles.coverRow}>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className={styles.fileInput} onChange={uploadCover} aria-labelledby="cover-label" tabIndex={-1} />
          <button ref={coverUploadButton} type="button" className={styles.upload} onClick={() => fileInput.current?.click()} disabled={coverLoading} aria-label={cover ? "เปลี่ยนภาพปก" : "อัปโหลดภาพปก"} aria-describedby={coverError ? "story-cover-error" : "story-cover-help"}>{cover ? <Image src={cover} alt="ตัวอย่างภาพปก" width={100} height={150} unoptimized /> : <><FontAwesomeIcon icon={faImage} aria-hidden="true" /><span>{coverLoading ? "กำลังอ่านภาพ..." : "อัปโหลดภาพปก"}</span></>}</button>
          <div className={styles.coverHelp}><p>แนะนำขนาด 800 × 1200 px</p><p>รองรับไฟล์ JPG, PNG หรือ WebP · ไม่เกิน 5 MB</p><p id="story-cover-help">{existingDraft ? "ต้องมีภาพปกก่อนบันทึก" : "สามารถเพิ่มหรือเปลี่ยนปกได้ภายหลัง"}</p>{cover && <><p className={styles.fileName}>{coverName}</p><button type="button" className={styles.removeCover} disabled={coverLoading} onClick={() => { setCover(""); setCoverName(""); setCoverIsAi(undefined); }}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /> นำภาพปกออก</button></>}</div>
        </div>{coverError && <p id="story-cover-error" role="alert" className={styles.error}>{coverError}</p>}
          <fieldset disabled={!cover || coverLoading} className="mt-ds-3 min-w-0 disabled:opacity-60">
            <legend className="text-ds-body-sm font-medium">ภาพปกนี้สร้างด้วย AI หรือไม่{existingDraft && <span className={styles.required} aria-hidden="true"> *</span>}</legend>
            <div className="flex flex-wrap gap-x-ds-3">
              <label className="inline-flex min-h-11 items-center gap-ds-2 text-ds-body-sm">
                <input type="radio" name="cover-ai" value="yes" required={Boolean(existingDraft)} className="h-4 w-4 accent-arn-accent" checked={coverIsAi === true} onChange={() => setCoverIsAi(true)} /> ใช่
              </label>
              <label className="inline-flex min-h-11 items-center gap-ds-2 text-ds-body-sm">
                <input type="radio" name="cover-ai" value="no" required={Boolean(existingDraft)} className="h-4 w-4 accent-arn-accent" checked={coverIsAi === false} onChange={() => setCoverIsAi(false)} /> ไม่ใช่
              </label>
            </div>
          </fieldset>
        </div></div>
        <div className={styles.field}>
          <label htmlFor="story-category">หมวดหลัก <span className={styles.required}>*</span></label>
          <div className={styles.select}>
            <select id="story-category" className={`ds-input ${styles.input}`} required value={category} onChange={(event) => {
              const primary = event.target.value;
              setCategory(primary);
              setSecondaryCategories((current) => normalizeSecondaryCategories(primary, current));
            }}>
              <option value="">เลือกหมวดหลัก</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
            <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="story-secondary-category">หมวดรอง <span className={styles.optional}>(ไม่บังคับ)</span></label>
          <div>
            <div className={styles.select}>
              <select id="story-secondary-category" className={`ds-input ${styles.input} disabled:opacity-50`} value="" disabled={secondaryCategories.length >= maxSecondaryCategories} aria-describedby="story-category-help" onChange={(event) => {
                const selected = event.target.value;
                setSecondaryCategories((current) => normalizeSecondaryCategories(category, [...current, selected]));
              }}>
                <option value="" disabled>เพิ่มหมวดรอง</option>
                {availableSecondaryCategories.map((item) => <option key={item}>{item}</option>)}
              </select>
              <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
            </div>
            <p id="story-category-help" role="status" className={styles.tagHelp}>เลือกได้สูงสุด {maxSecondaryCategories} หมวด ({secondaryCategories.length}/{maxSecondaryCategories})</p>
            {secondaryCategories.length > 0 && (
              <ul aria-label="หมวดรองที่เลือก" className="mt-ds-2 flex flex-wrap gap-ds-2">
                {secondaryCategories.map((item) => (
                  <li key={item} className={styles.tag}>
                    {item}
                    <button type="button" aria-label={`ลบหมวดรอง ${item}`} onClick={() => setSecondaryCategories((current) => current.filter((value) => value !== item))}>
                      <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {existingDraft && <div className={styles.field}>
          <label htmlFor="story-book-rating">ระดับความเหมาะสมของเนื้อหา <span className={styles.required} aria-hidden="true">*</span></label>
          <div className="min-w-0">
            <div className="flex items-center gap-ds-2">
              <div className={`${styles.select} min-w-0 flex-1`}>
                <select id="story-book-rating" className={`ds-input ${styles.input}`} required value={bookRating ?? ""} onChange={(event) => setBookRating(readBookRating(event.target.value))}>
                  <option value="" disabled>เลือกเรตหนังสือ</option>
                  {bookRatings.map(({ id, label }) => <option value={id} key={id}>{id} · {label}</option>)}
                </select>
                <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
              </div>
              <button type="button" className="ds-button-secondary h-11 w-11 shrink-0" aria-label="คำอธิบายเรตหนังสือ" aria-expanded={showRatingHelp} aria-controls="book-rating-help" onClick={() => setShowRatingHelp((visible) => !visible)}>
                <FontAwesomeIcon icon={faCircleInfo} className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div id="book-rating-help" hidden={!showRatingHelp} className="ds-card mt-ds-2 p-ds-3">
              <p className="text-ds-body-sm font-semibold">เกณฑ์เรตหนังสือของ ARN SPACE</p>
              <dl className="mt-ds-2 space-y-ds-2 text-ds-body-sm">
                {bookRatings.map(({ id, label, description }) => <div key={id}>
                  <dt className="font-medium">{id} · {label}</dt>
                  <dd className="text-arn-muted">{description}</dd>
                </div>)}
              </dl>
            </div>
          </div>
        </div>}
        <div className={styles.field}><label htmlFor="story-tags">แท็ก <span className={styles.optional}>(ไม่บังคับ)</span></label><div><div className={`ds-input ${styles.tags}`}>{tags.map((tag) => <span className={styles.tag} key={tag}>{tag}<button type="button" aria-label={`ลบแท็ก ${tag}`} onClick={() => setTags((current) => current.filter((item) => item !== tag))}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button></span>)}<input id="story-tags" placeholder={tags.length ? "เพิ่มแท็ก..." : "พิมพ์แล้วกด Enter เพื่อเพิ่มแท็ก เช่น แฟนตาซี โรแมนติก ดราม่า"} value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={tagKeyDown} onBlur={() => addTags(tagInput)} maxLength={100} disabled={tags.length >= 10} aria-describedby="tag-help" /></div><p id="tag-help" className={styles.tagHelp}>เพิ่มได้สูงสุด 10 แท็ก</p></div></div>
        {existingDraft && <div className={styles.field}>
          <span id="story-reader-permissions" className={styles.label}>สิทธิ์ของผู้อ่าน</span>
          <div role="group" aria-labelledby="story-reader-permissions">
            <label className="flex min-h-11 w-fit items-center gap-ds-2 text-ds-body-sm">
              <input id="story-allow-screenshots" type="checkbox" className="h-4 w-4 shrink-0 accent-arn-accent" checked={allowScreenshots} onChange={(event) => setAllowScreenshots(event.target.checked)} />
              อนุญาตให้แคปหน้าจอ
            </label>
            <label className="flex min-h-11 w-fit items-center gap-ds-2 text-ds-body-sm">
              <input id="story-allow-reader-comments" type="checkbox" className="h-4 w-4 shrink-0 accent-arn-accent" checked={allowReaderComments} onChange={(event) => setAllowReaderComments(event.target.checked)} />
              อนุญาตให้ผู้อ่านแสดงความคิดเห็น
            </label>
          </div>
        </div>}
        <footer className={styles.actions}>
          <p className={styles.editNote}><FontAwesomeIcon icon={faCircleInfo} aria-hidden="true" /> คุณสามารถแก้ไขข้อมูลทั้งหมดนี้ได้ในภายหลัง</p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <Link href={backHref} className={`ds-button-secondary ${styles.cancel}`}>ยกเลิก</Link>
          <button className={`ds-button-primary ${styles.submit}`} type="submit" disabled={saving || coverLoading || addingPenName}>{saving ? "กำลังบันทึก..." : draftId ? "บันทึกข้อมูลเรื่อง" : "สร้างเรื่อง"}<FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></button>
        </footer>
      </form>}
      {existingDraft && <WriterDraftDangerZone draft={existingDraft} disabled={saving} />}
    </main>
  </div>;
}

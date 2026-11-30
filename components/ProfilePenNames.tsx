"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { faCamera, faFeatherPointed, faPen, faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PenNameCard from "@/components/PenNameCard";
import PublicPenNames from "@/components/PublicPenNames";
import { messagesHref } from "@/data/reader-messages";
import { defaultPenNameAvatar, deleteWriterPenName, findDraftWriter, maxPenNameLength, prepareProfilePhoto, saveWriterPenName, updateWriterPenName, type WriterIdentity } from "@/data/reader-profile";
import type { WriterDraft } from "@/data/writer-drafts";
import { formatCount } from "@/data/writer-insights";
import { getWriterProjectMetrics, type WriterPreviewProject } from "@/data/writer-projects";

export default function ProfilePenNames({ writers, drafts, projects, publicPreview = false, publicPath = "/profile" }: {
  writers: WriterIdentity[];
  drafts: WriterDraft[];
  projects: WriterPreviewProject[];
  publicPreview?: boolean;
  publicPath?: string;
}) {
  const [editing, setEditing] = useState<{ id?: string; deleting?: boolean } | null>(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(defaultPenNameAvatar);
  const [replacementId, setReplacementId] = useState("");
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const createButton = useRef<HTMLButtonElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const fileField = useRef<HTMLInputElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const imageRequest = useRef(0);

  useEffect(() => {
    if (!editing || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    if (editing.deleting) cancelButton.current?.focus();
    else nameField.current?.focus();
  }, [editing]);

  const projectOwners = projects.map(project => ({ project, writerId: findDraftWriter(project, writers)?.id }));
  const draftCounts = new Map<string, number>();
  for (const draft of publicPreview ? [] : drafts) {
    const writer = findDraftWriter(draft, writers);
    if (writer) draftCounts.set(writer.id, (draftCounts.get(writer.id) ?? 0) + 1);
  }
  const editingWriter = writers.find(writer => writer.id === editing?.id);
  const deleting = Boolean(editing?.deleting);
  const workCount = editingWriter
    ? projectOwners.filter(({ writerId }) => writerId === editingWriter.id).length + (draftCounts.get(editingWriter.id) ?? 0)
    : 0;
  const replacements = writers.filter(writer => writer.id !== editing?.id);

  function openForm(trigger: HTMLButtonElement, writer?: WriterIdentity) {
    editButton.current = trigger;
    setName(writer?.name ?? "");
    setAvatar(writer?.avatar ?? defaultPenNameAvatar);
    setImageError("");
    setNotice("");
    setError("");
    setEditing({ id: writer?.id });
  }

  function closeForm() {
    imageRequest.current++;
    setLoadingImage(false);
    setEditing(null);
    editButton.current?.focus();
  }

  async function selectAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const request = ++imageRequest.current;
    setImageError("");
    setLoadingImage(true);
    try {
      const photo = await prepareProfilePhoto(file);
      if (request === imageRequest.current) setAvatar(photo);
    } catch (error) {
      if (request === imageRequest.current) setImageError(error instanceof Error ? error.message : "เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์อื่น");
    } finally {
      if (request === imageRequest.current) setLoadingImage(false);
    }
  }

  function savePenName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loadingImage) return;
    if (!name.trim()) {
      setError("กรุณากรอกนามปากกา");
      return;
    }
    try {
      const saved = editing?.id ? updateWriterPenName(editing.id, name, avatar) : saveWriterPenName(name, avatar).created;
      if (!saved) {
        setError("มีนามปากกานี้ในรายการแล้ว");
        return;
      }
      setNotice(editing?.id ? `แก้ไขนามปากกาเป็น “${name.trim()}” แล้ว` : `สร้างนามปากกา “${name.trim()}” แล้ว`);
      dialog.current?.close();
    } catch {
      setError("บันทึกนามปากกาไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingWriter || (workCount > 0 && !replacementId)) return;
    try {
      if (!deleteWriterPenName(editingWriter.id, replacementId || undefined)) {
        setError("กรุณาเลือกนามปากกาที่จะใช้กับผลงานก่อนลบ");
        return;
      }
      const replacement = replacements.find(writer => writer.id === replacementId);
      setNotice(replacement
        ? `ลบนามปากกา “${editingWriter.name}” และย้ายผลงานไปยัง “${replacement.name}” แล้ว`
        : `ลบนามปากกา “${editingWriter.name}” แล้ว`);
      editButton.current = createButton.current;
      dialog.current?.close();
    } catch {
      setError("ลบนามปากกาไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  const cards = writers.map(writer => {
    const ownedProjects = projectOwners.filter(({ writerId }) => writerId === writer.id).map(({ project }) => project);
    const publishedMetrics = ownedProjects.filter(project => project.published > 0).map(getWriterProjectMetrics);
    const stats = [
      { label: "งานเขียน", value: publicPreview ? publishedMetrics.length : ownedProjects.length + (draftCounts.get(writer.id) ?? 0), unit: "เรื่อง" },
      { label: "ยอดวิว", value: publishedMetrics.reduce((total, { views }) => total + (views ?? 0), 0), unit: "ครั้งที่เปิดดู" },
      { label: "ยอดอ่าน", value: publishedMetrics.reduce((total, { reads }) => total + (reads ?? 0), 0), unit: "ครั้งที่อ่าน" },
      { label: "ผู้ติดตาม", value: writer.followers ?? 0, unit: "คน" },
    ].map(({ label, value, unit }) => ({
      label, value: formatCount(value), title: `${value.toLocaleString("th-TH")} ${unit}`,
    }));

    return { writer, stats };
  });

  if (publicPreview) {
    return (
      <PublicPenNames
        id="profile-pen-names"
        path={publicPath}
        penNames={cards.map(({ writer, stats }) => {
          const params = new URLSearchParams({ reader: writer.name });
          if (writer.avatar.startsWith("/images/")) params.set("avatar", writer.avatar);

          return { id: writer.id, name: writer.name, avatar: writer.avatar, stats, messageHref: `${messagesHref}?${params}` };
        })}
      />
    );
  }

  return (<>
    <section aria-labelledby="profile-pen-names-title" className="ds-card scroll-mt-36 space-y-ds-3 p-ds-4 xl:scroll-mt-24" id="profile-pen-names">
      <div className="flex flex-wrap items-center justify-between gap-ds-3">
        <h2 className="flex items-center gap-ds-2 text-ds-h3" id="profile-pen-names-title">
          <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faFeatherPointed} />
          นามปากกาของฉัน
        </h2>
        <button aria-haspopup="dialog" className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3" onClick={(event) => openForm(event.currentTarget)} ref={createButton} type="button">
          <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faPlus} />
          สร้างนามปากกาใหม่
        </button>
      </div>
      {writers.length > 0 ? (
        <ul className="grid gap-ds-3 md:grid-cols-2">
          {cards.map(({ writer, stats }) => (
            <PenNameCard
              action={(
                <button aria-haspopup="dialog" aria-label={`แก้ไขนามปากกา ${writer.name}`} className="ds-button-secondary min-h-11 gap-ds-1 px-ds-2" onClick={(event) => openForm(event.currentTarget, writer)} type="button">
                  <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faPen} />
                  แก้ไข
                </button>
              )}
              avatar={writer.avatar}
              key={writer.id}
              name={writer.name}
              stats={stats}
            />
          ))}
        </ul>
      ) : <p className="text-ds-body-sm text-arn-muted">คุณยังไม่มีนามปากกา</p>}
      {notice && <p className="break-words text-ds-body-sm text-arn-accent-soft" role="status">{notice}</p>}
    </section>
    <dialog aria-labelledby="profile-pen-dialog-title" className="ds-section fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border-arn-border-strong bg-arn-raised p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-6" onClose={closeForm} ref={dialog}>
        {editing && (
          <form className="space-y-ds-4" id="profile-pen-name-form" onSubmit={deleting ? confirmDelete : savePenName}>
            <h3 className="text-ds-h2" id="profile-pen-dialog-title">{deleting ? "ลบนามปากกา" : editing.id ? "แก้ไขนามปากกา" : "สร้างนามปากกาใหม่"}</h3>
            {deleting ? (
              <>
                <p className="break-words text-ds-body-sm text-arn-muted">
                  {workCount > 0
                    ? `“${editingWriter?.name}” ใช้กับผลงาน ${workCount} เรื่อง คุณต้องการเปลี่ยนเป็นนามปากกาอะไร?`
                    : `คุณต้องการลบนามปากกา “${editingWriter?.name}” หรือไม่?`}
                </p>
                {workCount > 0 && (
                  replacements.length ? (
                    <label className="grid gap-ds-2 text-ds-body-sm">
                      นามปากกาที่จะใช้แทน
                      <select className="ds-input min-h-11 w-full px-ds-3" onChange={(event) => { setReplacementId(event.target.value); setError(""); }} required value={replacementId}>
                        <option value="">เลือกนามปากกา</option>
                        {replacements.map(writer => <option key={writer.id} value={writer.id}>{writer.name}</option>)}
                      </select>
                      <span className="text-arn-muted">ชื่อผู้เขียนในผลงานจะเปลี่ยนเป็นนามปากกาที่เลือก ผลงานและฉบับร่างจะยังอยู่ครบ</span>
                    </label>
                  ) : <p className="text-ds-body-sm text-arn-muted">สร้างนามปากกาใหม่ก่อน แล้วกลับมาเลือกเพื่อย้ายผลงานและลบนามปากกานี้</p>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-ds-3 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
                  <Image alt="ตัวอย่างรูปนามปากกา" className="h-16 w-16 rounded-full object-cover" height={64} src={avatar} width={64} />
                  <div className="min-w-0 space-y-ds-1">
                    <button className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3" disabled={loadingImage} onClick={() => fileField.current?.click()} type="button">
                      <FontAwesomeIcon aria-hidden="true" icon={faCamera} />{loadingImage ? "กำลังเตรียมรูป…" : "เลือกรูปนามปากกา"}
                    </button>
                    <input accept="image/jpeg,image/png,image/webp" aria-label="เลือกรูปนามปากกา" hidden onChange={selectAvatar} ref={fileField} type="file" />
                    <p className="text-ds-meta text-arn-muted">JPG, PNG หรือ WebP ไม่เกิน 5 MB</p>
                  </div>
                  {imageError && <p className="w-full text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{imageError}</p>}
                </div>
                <label className="grid gap-ds-2 text-ds-body-sm" htmlFor="profile-new-pen-name">
                  นามปากกา
                  <input className="ds-input min-h-11 w-full px-ds-3" id="profile-new-pen-name" maxLength={maxPenNameLength} onChange={(event) => { setName(event.target.value); setError(""); }} placeholder="เช่น ละอองหมึก" ref={nameField} required value={name} />
                  <span className="text-arn-muted">ชื่อนี้จะแสดงเป็นชื่อผู้เขียนในผลงานของคุณ</span>
                </label>
              </>
            )}
            {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
            <div className="flex flex-wrap items-center justify-end gap-ds-2 border-t border-arn-border pt-ds-3">
              {editing.id && !deleting && (
                <button className="mr-auto inline-flex min-h-11 items-center gap-ds-2 rounded-ds-sm px-ds-2 text-ds-body-sm text-[var(--arn-status-danger)] hover:bg-arn-surface" onClick={() => { setReplacementId(""); setError(""); setEditing({ id: editing.id, deleting: true }); }} type="button">
                  <FontAwesomeIcon aria-hidden="true" icon={faTrashCan} />ลบนามปากกา
                </button>
              )}
              <button className="ds-button-secondary min-h-11 px-ds-3" onClick={() => dialog.current?.close()} ref={cancelButton} type="button">ยกเลิก</button>
              <button className={deleting ? "ds-button-primary min-h-11 border-[var(--arn-status-danger)] bg-[var(--arn-status-danger)] px-ds-3 hover:border-[var(--arn-status-danger)] hover:bg-[var(--arn-status-danger)] disabled:opacity-50" : "ds-button-primary min-h-11 px-ds-3 disabled:opacity-50"} disabled={deleting ? !editingWriter || (workCount > 0 && !replacementId) : loadingImage} type="submit">
                {deleting ? "ยืนยันการลบ" : "บันทึกนามปากกา"}
              </button>
            </div>
          </form>
        )}
    </dialog>
  </>);
}

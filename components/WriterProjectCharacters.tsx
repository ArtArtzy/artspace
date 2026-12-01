"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { faPen, faPlus, faUser, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { prepareProfilePhoto } from "@/data/reader-profile";
import { deleteWriterCharacter, maxWriterCharacterNameLength, saveWriterCharacter, setWriterCharacterHiddenFromReaders, type WriterCharacter } from "@/data/writer-drafts";
import { isCharacterRelationship, type PlanningEntry } from "@/data/writer-planning";
import WriterPlanningDelete from "./WriterPlanningDelete";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";

export default function WriterProjectCharacters({ storyId, characters, entries }: { storyId: string; characters: WriterCharacter[]; entries: PlanningEntry[] }) {
  const [editing, setEditing] = useState<WriterCharacter | null>();
  const [visibilityError, setVisibilityError] = useState("");
  const relationshipCount = editing ? entries.filter((entry) => isCharacterRelationship(entry, editing.id)).length : 0;
  const visibleCount = characters.filter(({ hiddenFromReaders }) => !hiddenFromReaders).length;

  return (
    <section className="min-w-0" aria-labelledby="project-characters">
      <header className="flex flex-wrap items-center justify-between gap-ds-3">
        <div className="min-w-0">
          <h3 id="project-characters" className="text-ds-h3">ตัวละครในเรื่อง</h3>
          {characters.length > 0 && <p role="status" className="mt-ds-1 text-ds-body-sm text-arn-muted">
            แสดงในหน้าผู้อ่าน {visibleCount.toLocaleString("th-TH")} จาก {characters.length.toLocaleString("th-TH")} ตัวละคร
          </p>}
        </div>
        <button type="button" className={`ds-button-primary ${button}`} aria-haspopup="dialog" onClick={() => setEditing(null)}>
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
          เพิ่มตัวละคร
        </button>
      </header>
      {visibilityError && <p role="alert" className="mt-ds-3 text-ds-body-sm text-[var(--arn-status-danger)]">{visibilityError}</p>}
      {characters.length > 0 ? (
        <ul role="list" className="mt-ds-4 grid gap-ds-3 md:grid-cols-2 xl:grid-cols-3">
          {characters.map((character) => (
            <li key={character.id} className="min-w-0 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 md:p-ds-4">
              <div className="flex items-start gap-ds-3">
                <CharacterPortrait image={character.image} alt={`รูปตัวละคร ${character.name}`} compact />
                <div className="min-w-0 flex-1 break-words">
                  <h4 className="text-ds-body font-semibold">{character.name}</h4>
                  {character.role && <p className="text-ds-body-sm text-arn-muted">{character.role}</p>}
                </div>
                <button type="button" className={`ds-button-secondary shrink-0 ${button}`} aria-haspopup="dialog"
                  aria-label={`แก้ไขตัวละคร ${character.name}`} onClick={() => setEditing(character)}>
                  <FontAwesomeIcon icon={faPen} className="h-3 w-3" aria-hidden="true" />แก้ไข
                </button>
              </div>
              {(character.goal || character.background) && <dl className="mt-ds-3 grid gap-ds-3 break-words rounded-ds-md border border-arn-border bg-arn-raised p-ds-3 text-ds-body-sm">
                {character.goal && <div><dt className="font-medium text-arn-accent-soft">เป้าหมาย</dt><dd className="mt-ds-1 whitespace-pre-wrap">{character.goal}</dd></div>}
                {character.background && <div><dt className="font-medium text-arn-muted">ภูมิหลัง</dt><dd className="mt-ds-1 whitespace-pre-wrap">{character.background}</dd></div>}
              </dl>}
              <label className="mt-ds-2 flex min-h-11 cursor-pointer items-center gap-ds-2 rounded-ds-sm px-ds-2 py-ds-1 hover:bg-arn-raised">
                <input type="checkbox" role="switch" className="peer sr-only" checked={!character.hiddenFromReaders}
                  aria-label={`แสดง ${character.name} ในหน้าผู้อ่าน`}
                  onChange={(event) => {
                    setVisibilityError("");
                    try { setWriterCharacterHiddenFromReaders(storyId, character.id, !event.currentTarget.checked); }
                    catch { setVisibilityError("เปลี่ยนการแสดงตัวละครไม่สำเร็จ กรุณาลองอีกครั้ง"); }
                  }} />
                <span className="min-w-0 flex-1 text-ds-body-sm">แสดงในหน้าผู้อ่าน</span>
                <span aria-hidden="true" className="text-ds-meta text-arn-muted peer-checked:text-arn-accent-soft">{character.hiddenFromReaders ? "ปิด" : "เปิด"}</span>
                <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full border border-arn-border-strong bg-arn-raised after:absolute after:left-1 after:top-1/2 after:size-4 after:-translate-y-1/2 after:rounded-full after:bg-arn-muted after:content-[''] peer-checked:border-arn-accent peer-checked:bg-arn-accent peer-checked:after:translate-x-5 peer-checked:after:bg-arn-accent-ink peer-focus-visible:ring-2 peer-focus-visible:ring-arn-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-arn-surface" />
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-ds-4 rounded-ds-md border border-dashed border-arn-border-strong bg-arn-surface p-ds-4 text-ds-body text-arn-muted">ยังไม่มีตัวละคร</p>
      )}
      {editing !== undefined && <CharacterDialog storyId={storyId} character={editing} relationshipCount={relationshipCount} onClose={() => setEditing(undefined)} />}
    </section>
  );
}

export function CharacterPortrait({ image, alt, compact = false }: { image?: string; alt: string; compact?: boolean }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-ds-md border border-arn-border bg-arn-raised text-arn-muted ${compact ? "h-12 w-12 md:h-14 md:w-14" : "h-16 w-16"}`}>
      {image ? (
        <Image src={image} alt={alt} width={64} height={64} unoptimized className="h-full w-full object-cover" />
      ) : (
        <FontAwesomeIcon icon={faUser} className="h-5 w-5" aria-hidden="true" />
      )}
    </span>
  );
}

function CharacterDialog({ storyId, character, relationshipCount, onClose }: {
  storyId: string; character: WriterCharacter | null; relationshipCount: number; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState(character?.image);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  async function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setImageError("");
    setLoadingImage(true);
    try {
      setImage(await prepareProfilePhoto(file));
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์อื่น");
    } finally {
      setLoadingImage(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loadingImage) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    if (!name) {
      setSaveError("กรุณากรอกชื่อตัวละคร");
      return;
    }
    try {
      saveWriterCharacter(storyId, { name, image, role: String(fields.get("role")), goal: String(fields.get("goal")), background: String(fields.get("background")) }, character?.id);
      dialog.current?.close();
    } catch (error) {
      setSaveError(error instanceof DOMException && error.name === "QuotaExceededError" ? "พื้นที่จัดเก็บในเบราว์เซอร์เต็ม" : "บันทึกตัวละครไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="character-editor-title" onClose={onClose}
      className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6">
      <header className="mb-ds-3 flex items-center justify-between gap-ds-2">
        <h2 id="character-editor-title" className="text-ds-h2">{character ? "แก้ไขตัวละคร" : "เพิ่มตัวละคร"}</h2>
        <button type="button" className="ds-button-secondary h-11 w-11 shrink-0" aria-label="ปิด" onClick={() => dialog.current?.close()}>
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <form className="grid gap-ds-4" onSubmit={save}>
        <div className="grid gap-ds-2">
          <label htmlFor="character-name" className="text-ds-body-sm">ชื่อตัวละคร</label>
          <input id="character-name" name="name" required maxLength={maxWriterCharacterNameLength} defaultValue={character?.name}
            className="ds-input min-h-11 w-full min-w-0 px-ds-3 text-ds-body" autoFocus />
        </div>
        <div className="grid min-w-0 gap-ds-2">
          <label htmlFor="character-image" className="text-ds-body-sm">รูปตัวละคร</label>
          <CharacterPortrait image={image} alt="ตัวอย่างรูปตัวละคร" />
          <input id="character-image" type="file" accept="image/jpeg,image/png,image/webp" disabled={loadingImage} onChange={selectImage}
            aria-describedby="character-image-help" className="ds-input min-h-11 w-full min-w-0 p-ds-1 text-ds-body-sm file:mr-ds-2 file:rounded-ds-sm file:border-0 file:bg-arn-raised file:px-ds-2 file:py-ds-2 file:text-arn-text disabled:opacity-50" />
          <p id="character-image-help" className="text-ds-meta text-arn-muted">JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB</p>
          {loadingImage && <p role="status" className="text-ds-body-sm text-arn-muted">กำลังเตรียมรูป…</p>}
          {imageError && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{imageError}</p>}
        </div>
        <div className="grid gap-ds-2">
          <label htmlFor="character-role" className="text-ds-body-sm">บทบาท</label>
          <input id="character-role" name="role" maxLength={150} defaultValue={character?.role} className="ds-input min-h-11 w-full min-w-0 px-ds-3 text-ds-body" />
        </div>
        <div className="grid gap-ds-2">
          <label htmlFor="character-goal" className="text-ds-body-sm">เป้าหมาย</label>
          <textarea id="character-goal" name="goal" rows={2} maxLength={500} defaultValue={character?.goal} className="ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body" />
        </div>
        <div className="grid gap-ds-2">
          <label htmlFor="character-background" className="text-ds-body-sm">ภูมิหลัง</label>
          <textarea id="character-background" name="background" rows={3} maxLength={2000} defaultValue={character?.background} className="ds-input w-full min-w-0 px-ds-3 py-ds-2 text-ds-body" />
        </div>
        {saveError && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{saveError}</p>}
        <div className="flex flex-wrap justify-end gap-ds-2">
          {character && <WriterPlanningDelete label="ลบตัวละคร" name={character.name}
            detail={relationshipCount > 0 ? `ความสัมพันธ์ที่เชื่อมกับตัวละครนี้ ${relationshipCount.toLocaleString("th-TH")} รายการจะถูกลบด้วย` : undefined}
            onDelete={() => {
              deleteWriterCharacter(storyId, character.id);
              dialog.current?.close();
            }} />}
          <button type="button" className={`ds-button-secondary ${button}`} onClick={() => dialog.current?.close()}>ยกเลิก</button>
          <button type="submit" disabled={loadingImage} className={`ds-button-primary ${button} disabled:opacity-50`}>บันทึกตัวละคร</button>
        </div>
      </form>
    </dialog>
  );
}

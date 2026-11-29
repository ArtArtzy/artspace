"use client";

import { faCircleCheck, faCloudArrowUp, faLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type DragEvent, useId, useRef, useState } from "react";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const photoRequirements = [
  "ใช้รูปถ่ายด้านหน้าบัตรประชาชน",
  "ให้เห็นวันเดือนปีเกิดและเลขบัตร 10 หลักท้ายชัดเจน",
  "ปิดเลข 3 หลักแรกและข้อมูลส่วนอื่นได้ เช่น ชื่อ รูปถ่าย และที่อยู่",
];

export default function AgeVerificationMockup() {
  const uploadNoteId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseButtonRef = useRef<HTMLButtonElement>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  function selectImage(file?: File) {
    if (!file) return;

    setShowUnavailable(false);
    if (file.size === 0 || !imageTypes.includes(file.type)) {
      setFileName("");
      setError("โปรดเลือกไฟล์รูป JPG, PNG หรือ WebP ที่มีข้อมูล");
      return;
    }

    setFileName(file.name);
    setError("");
  }

  function dropImage(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectImage(event.dataTransfer.files[0]);
  }

  function clearSelection() {
    setFileName("");
    setShowUnavailable(false);
    chooseButtonRef.current?.focus();
  }

  return (
    <div className="space-y-ds-4">
      <section>
        <h3 className="text-ds-body font-semibold">เตรียมรูปบัตรประชาชน</h3>
        <ul className="mt-ds-2 space-y-ds-2 text-ds-body-sm text-arn-muted">
          {photoRequirements.map((requirement) => (
            <li className="flex items-start gap-ds-2" key={requirement}>
              <FontAwesomeIcon aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 text-arn-accent-soft" icon={faCircleCheck} />
              <span>{requirement}</span>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <input accept={imageTypes.join(",")} hidden onChange={(event) => {
          selectImage(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }} ref={inputRef} type="file" />
        <button
          aria-describedby={uploadNoteId}
          className={`ds-focus flex w-full flex-col items-center gap-ds-1 rounded-ds-md border border-dashed px-ds-3 py-ds-5 text-center transition-colors [&>*]:pointer-events-none ${isDragging ? "border-arn-accent bg-arn-raised" : "border-arn-border-strong bg-arn-surface hover:border-arn-accent hover:bg-arn-raised"}`}
          onClick={() => inputRef.current?.click()}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            setIsDragging(true);
          }}
          onDrop={dropImage}
          ref={chooseButtonRef}
          type="button"
        >
          <FontAwesomeIcon aria-hidden="true" className="mb-ds-1 h-6 w-6 text-arn-accent-soft" icon={faCloudArrowUp} />
          <span className="text-ds-body-sm font-semibold">{fileName ? "คลิกเพื่อเปลี่ยนรูปบัตรประชาชน" : "คลิกเพื่อเลือกรูปบัตรประชาชน"}</span>
          <span className="text-ds-body-sm text-arn-muted">หรือลากไฟล์มาวางที่นี่</span>
          <span className="text-ds-meta text-arn-muted">รองรับ JPG, PNG และ WebP</span>
        </button>
        {error && <p className="mt-ds-2 text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
        <div aria-live="polite">
          {fileName && (
            <div className="mt-ds-2 flex items-center justify-between gap-ds-2">
              <p className="min-w-0 break-all text-ds-body-sm">ไฟล์ที่เลือก {fileName}</p>
              <button className="ds-button-secondary min-h-11 shrink-0 px-ds-3" onClick={clearSelection} type="button">นำไฟล์ออก</button>
            </div>
          )}
        </div>
      </div>

      <aside className="flex items-start gap-ds-2 text-ds-body-sm text-arn-muted" id={uploadNoteId}>
        <FontAwesomeIcon aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 text-arn-accent-soft" icon={faLock} />
        <p><strong className="text-arn-text">หมายเหตุ</strong> ข้อมูลบนบัตรที่ส่งเพื่อยืนยันอายุจะถูกจัดเก็บแบบเข้ารหัส และใช้เพื่อยืนยันอายุเท่านั้น</p>
      </aside>

      <div>
        <button className="ds-button-primary min-h-11 w-full px-ds-3 disabled:cursor-not-allowed disabled:opacity-50" disabled={!fileName} onClick={() => setShowUnavailable(true)} type="button">ยืนยันอายุ</button>
        {showUnavailable && <p className="mt-ds-2 text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">ขณะนี้ยังไม่สามารถส่งคำขอยืนยันอายุได้</p>}
      </div>
    </div>
  );
}

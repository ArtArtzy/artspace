"use client";

import { faFlag, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";

type ReportTarget = {
  kind: "thread" | "comment" | "message" | "episode";
  id: string;
  context?: string;
  contextId?: string;
};

const targetLabels = { thread: "กระทู้", comment: "ความคิดเห็น", message: "ข้อความ", episode: "ของตอนนี้" } as const;
const reportCategories = ["สแปมหรือโฆษณา", "การคุกคามหรือใช้ถ้อยคำไม่เหมาะสม", "เนื้อหาไม่เหมาะสม", "เปิดเผยข้อมูลส่วนตัว", "อื่น ๆ"];
const maxDetailsLength = 1000;

export function ContentReportDialog({ target, onClose }: { target: ReportTarget; onClose: () => void }) {
  const titleId = useId();
  const detailsId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const [details, setDetails] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      detailsRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (saved) doneRef.current?.focus();
  }, [saved]);

  function saveReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reportDetails = details.trim();
    if (!reportDetails || reportDetails.length > maxDetailsLength) return;

    const category = new FormData(event.currentTarget).get("category");
    const now = new Date();
    const reportId = globalThis.crypto?.randomUUID?.() ?? `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
    try {
      window.localStorage.setItem(`arnspace-content-report:${reportId}`, JSON.stringify({
        kind: target.kind,
        targetId: target.id,
        contextId: target.contextId,
        category: typeof category === "string" && category ? category : undefined,
        details: reportDetails,
        createdAt: now.toISOString(),
      }));
      setSaved(true);
    } catch {
      setError(true);
    }
  }

  const close = () => dialogRef.current?.close();

  return (
    <dialog aria-labelledby={titleId} className="ds-section fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-5" onClose={onClose} ref={dialogRef}>
      <header className="flex items-start justify-between gap-ds-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-ds-2 text-ds-h2" id={titleId}>
            <FontAwesomeIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-arn-accent-soft" icon={faFlag} />
            แจ้งปัญหา{targetLabels[target.kind]}
          </h2>
          {target.context && <p className="mt-ds-1 break-words text-ds-body-sm text-arn-muted">{target.context}</p>}
        </div>
        <button aria-label="ปิดหน้าต่างแจ้งปัญหา" className="ds-button-secondary h-11 w-11 shrink-0" onClick={close} type="button">
          <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faXmark} />
        </button>
      </header>

      {saved ? (
        <div className="mt-ds-4 space-y-ds-3">
          <p className="text-ds-body-sm text-arn-accent-soft" role="status">บันทึกการแจ้งปัญหาในเบราว์เซอร์นี้แล้ว</p>
          <div className="flex justify-end"><button className="ds-button-primary min-h-11 px-ds-4" onClick={close} ref={doneRef} type="button">ปิด</button></div>
        </div>
      ) : (
        <form className="mt-ds-4 space-y-ds-3" onSubmit={saveReport}>
          <label className="block space-y-ds-1 text-ds-body-sm">
            <span>ประเภทปัญหา <span className="text-arn-muted">(ไม่บังคับ)</span></span>
            <select className="ds-input block min-h-11 w-full px-ds-3" defaultValue="" name="category">
              <option value="">เลือกประเภทปัญหา</option>
              {reportCategories.map(category => <option key={category}>{category}</option>)}
            </select>
          </label>
          <div>
            <label className="text-ds-body-sm" htmlFor={detailsId}>รายละเอียดปัญหา</label>
            <textarea aria-describedby={`${detailsId}-help`} className="ds-input mt-ds-1 block w-full resize-y px-ds-3 py-ds-2 text-ds-body-sm" id={detailsId} maxLength={maxDetailsLength} onChange={event => { setDetails(event.target.value); setError(false); }} placeholder="อธิบายสิ่งที่พบและส่วนที่เกี่ยวข้องกับปัญหา" ref={detailsRef} required rows={4} value={details} />
            <p className="mt-ds-1 text-right text-ds-meta text-arn-muted" id={`${detailsId}-help`}>
              {details.length} / {maxDetailsLength}
            </p>
          </div>
          {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
          <div className="flex flex-wrap justify-end gap-ds-2">
            <button className="ds-button-secondary min-h-11 px-ds-4" onClick={close} type="button">ยกเลิก</button>
            <button className="ds-button-primary min-h-11 px-ds-4 disabled:cursor-not-allowed disabled:opacity-50" disabled={!details.trim()} type="submit">บันทึกการแจ้งปัญหา</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default function ContentReportButton({ target, compact = false }: { target: ReportTarget; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const label = `แจ้งปัญหา${targetLabels[target.kind]}`;

  return (
    <>
      <button aria-haspopup="dialog" aria-label={target.context ? `${label} ${target.context}` : label} className={`ds-focus inline-flex min-h-11 shrink-0 items-center justify-center gap-ds-2 rounded-ds-sm text-ds-body-sm text-arn-muted hover:bg-arn-raised hover:text-arn-text ${compact ? "w-11" : "px-ds-2"}`} onClick={() => setOpen(true)} ref={triggerRef} title={label} type="button">
        <FontAwesomeIcon aria-hidden="true" className="h-3.5 w-3.5" icon={faFlag} />
        {!compact && "แจ้งปัญหา"}
      </button>
      {open && <ContentReportDialog onClose={() => { setOpen(false); triggerRef.current?.focus(); }} target={target} />}
    </>
  );
}

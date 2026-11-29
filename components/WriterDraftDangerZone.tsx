"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { faTrashCan, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { deleteWriterDraft } from "@/data/writer-drafts";

const confirmationPhrase = "ลบเรื่อง";

export default function WriterDraftDangerZone({ draft, disabled }: { draft: { id: string; title: string }; disabled: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmationInput = useRef<HTMLInputElement>(null);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const canDelete = confirmation.trim() === confirmationPhrase;

  function confirmDeletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canDelete || disabled) return;
    try {
      deleteWriterDraft(draft.id);
    } catch {
      setError("ลบเรื่องไม่สำเร็จ กรุณาลองอีกครั้ง");
      return;
    }
    dialog.current?.close();
    router.replace("/write/projects");
  }

  return <>
    <section aria-labelledby="draft-danger-title" className="ds-card mt-ds-6 border-[var(--arn-status-danger)] p-ds-4">
      <h2 id="draft-danger-title" className="flex items-center gap-ds-2 text-ds-h3 text-[var(--arn-status-danger)]">
        <FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4 shrink-0" aria-hidden="true" /> การดำเนินการที่ย้อนกลับไม่ได้
      </h2>
      <p className="mt-ds-2 text-ds-body-sm text-arn-muted">การลบเรื่องจะลบข้อมูลของเรื่องและตอนทั้งหมดในเรื่องนี้อย่างถาวร กู้คืนไม่ได้</p>
      <button type="button" aria-haspopup="dialog" disabled={disabled} className="ds-button-secondary mt-ds-3 min-h-11 gap-ds-2 border-[var(--arn-status-danger)] px-ds-3 text-ds-body-sm text-[var(--arn-status-danger)]" onClick={() => { dialog.current?.showModal(); confirmationInput.current?.focus(); }}>
        <FontAwesomeIcon icon={faTrashCan} className="h-4 w-4" aria-hidden="true" /> ลบเรื่อง
      </button>
    </section>
    <dialog ref={dialog} aria-labelledby="delete-draft-title" aria-describedby="delete-draft-impact" className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain border-[var(--arn-status-danger)] p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-5" onClose={() => { setConfirmation(""); setError(""); }}>
      <form className="space-y-ds-3" onSubmit={confirmDeletion}>
        <h2 id="delete-draft-title" className="text-ds-h2">ลบเรื่องถาวร</h2>
        <p id="delete-draft-impact" className="break-words text-ds-body-sm text-arn-muted">เรื่อง <strong className="text-arn-text">“{draft.title}”</strong> รวมถึงภาพปก ข้อมูลเรื่อง และตอนทั้งหมดในเรื่องนี้จะถูกลบถาวรและกู้คืนไม่ได้</p>
        <div className="space-y-ds-2">
          <label htmlFor="delete-draft-confirmation" className="block text-ds-body-sm">พิมพ์ <strong>{confirmationPhrase}</strong> เพื่อยืนยัน</label>
          <input id="delete-draft-confirmation" ref={confirmationInput} type="text" autoComplete="off" spellCheck={false} className="ds-input min-h-11 w-full px-ds-3 text-ds-body" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
        </div>
        {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        <footer className="flex flex-wrap justify-end gap-ds-2 border-t border-arn-border pt-ds-3">
          <button type="button" className="ds-button-secondary min-h-11 px-ds-3" onClick={() => dialog.current?.close()}>ยกเลิก</button>
          <button type="submit" disabled={!canDelete || disabled} className="ds-button-primary min-h-11 border-[var(--arn-status-danger)] bg-[var(--arn-status-danger)] px-ds-3 text-arn-canvas enabled:hover:border-arn-text enabled:hover:bg-arn-text disabled:cursor-not-allowed disabled:border-arn-border disabled:bg-arn-soft disabled:text-arn-muted">ลบเรื่องถาวร</button>
        </footer>
      </form>
    </dialog>
  </>;
}

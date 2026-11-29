"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { faArrowRight, faCircleCheck, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const confirmationPhrase = "ลบบัญชี ARN SPACE";

function DeleteAccountDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const canSubmit = acknowledged && confirmation.trim() === confirmationPhrase;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (submitted) doneRef.current?.focus();
  }, [submitted]);

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) setSubmitted(true);
  }

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      aria-describedby={submitted ? "delete-account-description delete-account-preview" : "delete-account-description"}
      aria-labelledby="delete-account-dialog-title"
      className="ds-section fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-6"
      onClose={onClose}
      ref={dialogRef}
    >
      <header className="flex items-center gap-ds-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-ds-md bg-arn-surface ${submitted ? "text-arn-accent" : "text-[var(--arn-status-danger)]"}`}>
          <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={submitted ? faCircleCheck : faTrashCan} />
        </span>
        <h2 className="text-ds-h2" id="delete-account-dialog-title">{submitted ? "ส่งคำขอลบบัญชีแล้ว" : "ขอลบบัญชี ARN SPACE"}</h2>
      </header>
      <p className="mt-ds-3 text-ds-body text-arn-muted" id="delete-account-description">
        {submitted
          ? "คำขออยู่ในขั้นตอนรอตรวจสอบ ทีมงานอาจขอข้อมูลเพิ่มเติมเพื่อยืนยันความเป็นเจ้าของบัญชี"
          : "ทีมงานจะตรวจสอบคำขอก่อนดำเนินการ เมื่อการลบบัญชีเสร็จสิ้น คุณจะสูญเสียการเข้าถึงบัญชีนี้อย่างถาวร"}
      </p>

      {submitted ? (
        <>
          <p className="mt-ds-4 text-ds-body-sm text-arn-muted" id="delete-account-preview" role="status">นี่คือผลลัพธ์ตัวอย่างจากการส่งคำขอในโหมดจำลอง</p>
          <div className="mt-ds-5 flex justify-end">
            <button className="ds-button-primary min-h-11 px-ds-4" onClick={close} ref={doneRef} type="button">เสร็จสิ้น</button>
          </div>
        </>
      ) : (
        <form className="mt-ds-4 space-y-ds-4" onSubmit={submitRequest}>
          <div className="rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
            <h3 className="text-ds-body-sm font-semibold">ก่อนส่งคำขอ</h3>
            <ul className="mt-ds-2 list-disc space-y-ds-1 pl-ds-5 text-ds-body-sm text-arn-muted">
              <li>คุณจะสูญเสียการเข้าถึงข้อมูลโปรไฟล์ ชั้นหนังสือ ประวัติการอ่าน และรายการติดตามที่ผูกกับบัญชี</li>
              <li>หากคุณมีผลงานที่เผยแพร่บน ARN SPACE โปรดเก็บสำเนาที่ต้องการไว้ก่อนส่งคำขอ</li>
            </ul>
          </div>
          <label className="flex min-h-11 cursor-pointer items-start gap-ds-3 text-ds-body-sm">
            <input
              checked={acknowledged}
              className="ds-focus mt-ds-1 h-4 w-4 shrink-0 accent-arn-accent"
              onChange={(event) => setAcknowledged(event.target.checked)}
              required
              type="checkbox"
            />
            <span>ฉันเข้าใจว่าการลบบัญชีมีผลถาวรและต้องการส่งคำขอลบบัญชี</span>
          </label>
          <div className="space-y-ds-2">
            <label className="block text-ds-body-sm text-arn-muted" htmlFor="delete-account-confirmation">
              พิมพ์ <strong className="font-semibold text-arn-text">{confirmationPhrase}</strong> เพื่อยืนยัน
            </label>
            <input
              autoCapitalize="none"
              autoComplete="off"
              className="ds-input min-h-11 w-full px-ds-3 text-ds-body"
              id="delete-account-confirmation"
              onChange={(event) => setConfirmation(event.target.value)}
              required
              spellCheck={false}
              type="text"
              value={confirmation}
            />
          </div>
          <div className="flex flex-wrap justify-end gap-ds-2 border-t border-arn-border pt-ds-4">
            <button className="ds-button-secondary min-h-11 px-ds-4" onClick={close} ref={cancelRef} type="button">ยกเลิก</button>
            <button
              className="ds-button-primary min-h-11 border-[var(--arn-status-danger)] bg-[var(--arn-status-danger)] px-ds-4 text-arn-canvas enabled:hover:border-arn-text enabled:hover:bg-arn-text disabled:cursor-not-allowed disabled:border-arn-border disabled:bg-arn-soft disabled:text-arn-muted"
              disabled={!canSubmit}
              type="submit"
            >
              ส่งคำขอลบบัญชี
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default function DeleteAccountSection() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <section aria-labelledby="settings-delete-title" className="mt-ds-5 rounded-ds-lg border border-[color-mix(in_srgb,var(--arn-status-danger)_45%,transparent)] p-ds-4">
      <h3 className="text-ds-body font-semibold text-[var(--arn-status-danger)]" id="settings-delete-title">การลบบัญชี</h3>
      <p className="mt-ds-1 text-ds-body-sm text-arn-muted">ยื่นคำขอลบบัญชีและข้อมูลที่เกี่ยวข้อง</p>
      <div className="flex justify-end">
        <button aria-haspopup="dialog" className="ds-focus inline-flex min-h-11 items-center gap-ds-2 rounded-ds-sm px-ds-2 text-ds-body-sm font-medium text-[var(--arn-status-danger)] hover:bg-arn-soft" id="delete-account" onClick={() => setOpen(true)} ref={triggerRef} type="button">
          ขอลบบัญชี <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faArrowRight} />
        </button>
      </div>
      {open && <DeleteAccountDialog onClose={() => { setOpen(false); triggerRef.current?.focus(); }} />}
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";

export default function WriterPlanningDelete({ label, name, detail, onDelete }: {
  label: string; name: string; detail?: string; onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);

  function confirm() {
    try {
      onDelete();
    } catch {
      setError("ลบไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  if (!confirming) return (
    <button type="button" ref={trigger} className={`ds-button-secondary mr-auto text-[var(--arn-status-danger)] ${button}`} onClick={() => setConfirming(true)}>
      <FontAwesomeIcon icon={faTrash} className="h-3.5 w-3.5" aria-hidden="true" />{label}
    </button>
  );

  return (
    <div role="group" aria-label="ยืนยันการลบ" className="w-full min-w-0 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3">
      <p className="break-words text-ds-body-sm font-medium text-[var(--arn-status-danger)]">ลบ “{name}” ใช่ไหม?</p>
      {detail && <p className="mt-ds-1 text-ds-body-sm text-arn-muted">{detail}</p>}
      {error && <p className="mt-ds-1 text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
      <div className="mt-ds-3 flex flex-wrap gap-ds-2">
        <button type="button" autoFocus className={`ds-button-secondary ${button}`} onClick={() => {
          setConfirming(false);
          setError("");
          requestAnimationFrame(() => trigger.current?.focus());
        }}>เก็บรายการไว้</button>
        <button type="button" className={`ds-button-secondary border-[var(--arn-status-danger)] text-[var(--arn-status-danger)] ${button}`} onClick={confirm}>ยืนยันการลบ</button>
      </div>
    </div>
  );
}

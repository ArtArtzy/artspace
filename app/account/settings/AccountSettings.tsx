"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  faArrowRightFromBracket,
  faBell,
  faChevronDown,
  faChevronRight,
  faDesktop,
  faKey,
  faLink,
  faLock,
  faShieldHalved,
  faUser,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useStoredAuthState } from "@/components/useHomeAuth";
import { readerAccountName } from "@/data/reader-preferences";
import DeleteAccountSection from "./DeleteAccountSection";
import NotificationSettings from "./NotificationSettings";
import SecurityDialog, { type SecurityAction } from "./SecurityDialog";

const sections = {
  account: { title: "ข้อมูลบัญชี", description: "จัดการข้อมูลที่ใช้สำหรับบัญชี ARN SPACE ของคุณ", icon: faUser },
  security: { title: "ความปลอดภัย", description: "จัดการการเข้าสู่ระบบและปกป้องบัญชีของคุณ", icon: faShieldHalved },
  notifications: { title: "การแจ้งเตือน", description: "จัดการการแจ้งเตือนที่คุณได้รับจาก ARN SPACE", icon: faBell },
};

const securityActions = [
  { id: "password", title: "เปลี่ยนรหัสผ่าน", description: "จัดการรหัสผ่านสำหรับเข้าสู่ระบบ", icon: faKey },
  { id: "two-factor", title: "การยืนยันสองขั้นตอน (2FA)", description: "เพิ่มความปลอดภัยในการเข้าสู่ระบบ", icon: faShieldHalved },
  { id: "linked-accounts", title: "บัญชีที่เชื่อมต่อ", description: "จัดการบัญชีโซเชียลที่ใช้เข้าสู่ระบบ", icon: faLink },
  { id: "devices", title: "อุปกรณ์ที่เข้าสู่ระบบ", description: "ตรวจสอบอุปกรณ์ที่กำลังใช้งานบัญชี", icon: faDesktop },
  { id: "sign-out-all", title: "ออกจากระบบทุกอุปกรณ์", description: "ยกเลิกเซสชันการเข้าสู่ระบบทั้งหมด", icon: faArrowRightFromBracket },
] satisfies { id: SecurityAction; title: string; description: string; icon: IconDefinition }[];

type Section = keyof typeof sections;
type EditableField = "gender" | "birthDate";

const sampleAccountEmail = "art.artzy@example.com";
const genderOptions = new Map([
  ["unspecified", "ไม่ประสงค์ระบุ"],
  ["female", "หญิง"],
  ["male", "ชาย"],
  ["other", "อื่น ๆ"],
]);
const birthDateFormat = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", { dateStyle: "long", timeZone: "UTC" });
const bangkokDateFormat = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "Asia/Bangkok" });
const birthDateError = "กรุณาเลือกวันเกิดที่ไม่เกินวันนี้";

const editableFields = {
  gender: {
    label: "เพศ",
    defaultValue: "unspecified",
    storageKey: "arnspace-reader-gender",
  },
  birthDate: {
    label: "วันเกิด",
    defaultValue: "",
    storageKey: "arnspace-reader-birth-date",
  },
} as const;

const sectionIds = Object.keys(sections) as Section[];
const cardClass = "ds-card rounded-ds-lg border-arn-border-strong bg-arn-raised bg-none";
const textActionClass = "ds-focus inline-flex min-h-11 shrink-0 items-center gap-ds-2 rounded-ds-sm px-ds-2 text-ds-body-sm font-medium text-arn-accent hover:bg-arn-soft hover:text-arn-accent-soft";
const rowClass = "ds-focus group flex min-h-[76px] w-full items-center gap-ds-3 rounded-ds-sm px-ds-2 py-ds-3 text-left transition-colors hover:bg-arn-surface";

function isValidBirthDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000") || value > bangkokDateFormat.format(new Date())) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function AccountField({ label, value, action }: { label: string; value: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-[76px] items-center justify-between gap-ds-2 border-t border-arn-border-strong py-ds-3">
      <div className="min-w-0">
        <dt className="text-ds-body-sm text-arn-muted">{label}</dt>
        <dd className="mt-ds-1 break-words text-ds-body font-medium">{value}</dd>
      </div>
      {action}
    </div>
  );
}

function EditableAccountField({ field, editing, onEdit, onClose }: {
  field: EditableField;
  editing: boolean;
  onEdit: () => void;
  onClose: () => void;
}) {
  const config = editableFields[field];
  const [value, setValue] = useState<string>(config.defaultValue);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const formId = `settings-${field}-form`;
  const inputId = `settings-${field}-input`;
  const isGender = field === "gender";
  let displayValue: ReactNode = "ยังไม่มีข้อมูล";
  if (isGender) {
    displayValue = genderOptions.get(value);
  } else if (value) {
    displayValue = <time dateTime={value}>{birthDateFormat.format(new Date(`${value}T00:00:00Z`))}</time>;
  }

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(config.storageKey);
      if (stored && (isGender ? genderOptions.has(stored) : isValidBirthDate(stored))) setValue(stored);
    } catch {
      // Keep the default value when storage is unavailable.
    }
  }, [config.storageKey, isGender]);

  useEffect(() => {
    if (editing) form.current?.querySelector<HTMLElement>("[name]")?.focus();
  }, [editing]);

  function closeEditor() {
    onClose();
    setError("");
    editButton.current?.focus();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextValue = String(new FormData(event.currentTarget).get(field) ?? "").trim();
    if (isGender && !genderOptions.has(nextValue)) {
      setError("กรุณาเลือกเพศจากรายการ");
      return;
    }
    if (!isGender && !isValidBirthDate(nextValue)) {
      setError(birthDateError);
      form.current?.querySelector("input")?.focus();
      return;
    }
    try {
      window.localStorage.setItem(config.storageKey, nextValue);
    } catch {
      setError("บันทึกข้อมูลไม่ได้ กรุณาลองอีกครั้ง");
      return;
    }
    setValue(nextValue);
    setSaved(true);
    closeEditor();
  }

  return (
    <>
      <dl>
        <AccountField label={config.label} value={displayValue} action={
          <button
            aria-controls={editing ? formId : undefined}
            aria-expanded={editing}
            aria-label={`แก้ไข${config.label}`}
            className={textActionClass}
            id={field}
            onClick={() => {
              if (editing) {
                closeEditor();
                return;
              }
              setError("");
              setSaved(false);
              onEdit();
            }}
            ref={editButton}
            type="button"
          >
            แก้ไข
          </button>
        } />
      </dl>
      {editing && (
        <form className="mb-ds-4 space-y-ds-3 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3" id={formId} onSubmit={save} ref={form}>
          <label className="block text-ds-body-sm text-arn-muted" htmlFor={inputId}>{config.label}</label>
          {!isGender ? (
            <input
              aria-describedby={error ? `${formId}-error` : undefined}
              aria-invalid={Boolean(error)}
              autoComplete="bday"
              className="ds-input block min-h-11 min-w-0 w-full px-ds-3 text-ds-body"
              defaultValue={value}
              id={inputId}
              max={bangkokDateFormat.format(new Date())}
              name={field}
              onChange={() => setError("")}
              onInvalid={() => setError(birthDateError)}
              required
              type="date"
            />
          ) : (
            <select
              aria-describedby={error ? `${formId}-error` : undefined}
              aria-invalid={Boolean(error)}
              className="ds-input min-h-11 w-full px-ds-3 text-ds-body"
              defaultValue={value}
              id={inputId}
              name={field}
              onChange={() => setError("")}
            >
              {Array.from(genderOptions, ([option, label]) => <option key={option} value={option}>{label}</option>)}
            </select>
          )}
          {error && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" id={`${formId}-error`} role="alert">{error}</p>}
          <div className="flex flex-wrap justify-end gap-ds-2">
            <button className="ds-button-secondary min-h-11 px-ds-3" onClick={closeEditor} type="button">ยกเลิก</button>
            <button className="ds-button-primary min-h-11 px-ds-3" type="submit">บันทึก</button>
          </div>
        </form>
      )}
      {saved && <p className="mb-ds-3 text-ds-body-sm text-arn-accent" role="status">บันทึก{config.label}แล้ว</p>}
    </>
  );
}

function ActionLabel({ icon, title, description }: { icon: IconDefinition; title: string; description: string }) {
  return (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ds-md bg-arn-surface text-arn-muted group-hover:text-arn-accent">
        <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-ds-body font-semibold">{title}</span>
        <span className="mt-ds-1 block text-ds-body-sm text-arn-muted">{description}</span>
      </span>
      <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted group-hover:text-arn-accent" icon={faChevronRight} />
    </>
  );
}

export default function AccountSettings() {
  const auth = useStoredAuthState();
  const [active, setActive] = useState<Section>("account");
  const [editingField, setEditingField] = useState<EditableField | null>(null);
  const [securityAction, setSecurityAction] = useState<(typeof securityActions)[number] | null>(null);
  const securityTrigger = useRef<HTMLButtonElement>(null);
  const section = sections[active];

  function selectSection(id: Section) {
    setActive(id);
    setEditingField(null);
  }

  if (auth === false) {
    return (
      <section className={`${cardClass} p-ds-5`}>
        <h2 className="text-ds-h3">เข้าสู่ระบบเพื่อจัดการบัญชี</h2>
        <Link className="ds-button-primary mt-ds-4 min-h-11 px-ds-4" href="/login?returnTo=%2Faccount%2Fsettings">เข้าสู่ระบบ</Link>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-ds-4 xl:grid-cols-[16rem_minmax(0,1fr)]">
      <label className="relative block md:hidden">
        <span className="sr-only">หมวดการตั้งค่าบัญชี</span>
        <FontAwesomeIcon aria-hidden="true" className="pointer-events-none absolute left-ds-3 top-1/2 h-4 w-4 -translate-y-1/2 text-arn-accent" icon={section.icon} />
        <select
          aria-controls="settings-panel"
          className="ds-input ds-focus min-h-11 w-full appearance-none pl-ds-10 pr-ds-8 text-ds-body"
          onChange={(event) => selectSection(event.target.value as Section)}
          value={active}
        >
          {sectionIds.map((id) => <option key={id} value={id}>{sections[id].title}</option>)}
        </select>
        <FontAwesomeIcon aria-hidden="true" className="pointer-events-none absolute right-ds-3 top-1/2 h-3 w-3 -translate-y-1/2 text-arn-muted" icon={faChevronDown} />
      </label>

      <nav aria-label="หมวดการตั้งค่าบัญชี" className={`${cardClass} hidden gap-ds-1 p-ds-2 md:grid md:grid-cols-3 xl:grid-cols-1`}>
        {sectionIds.map((id) => {
          const { title, icon } = sections[id];
          return (
            <button
              aria-controls="settings-panel"
              aria-pressed={active === id}
              className="ds-focus sidebar-body flex min-h-11 items-center gap-ds-2 rounded-ds-md border border-transparent px-ds-2 text-left text-arn-muted transition-colors hover:bg-arn-surface hover:text-arn-text aria-pressed:border-arn-border-strong aria-pressed:bg-[color-mix(in_srgb,var(--arn-color-accent)_10%,var(--arn-color-surface-raised))] aria-pressed:text-arn-accent sm:px-ds-3"
              key={id}
              onClick={() => selectSection(id)}
              type="button"
            >
              <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={icon} />
              <span>{title}</span>
            </button>
          );
        })}
      </nav>

      <section aria-labelledby="settings-panel-title" className={`${cardClass} min-w-0 p-ds-4 md:p-ds-6`} id="settings-panel">
        <header className="mb-ds-5 space-y-ds-2">
          <h2 className="text-ds-h2" id="settings-panel-title">{section.title}</h2>
          <p className="text-ds-body-sm text-arn-muted">{section.description}</p>
        </header>

        {active === "account" && (
          <>
            <dl>
              <AccountField
                label="ชื่อบัญชี"
                value={<>{readerAccountName}<span className="mt-ds-1 block text-ds-body-sm font-normal text-arn-muted">ชื่อบัญชีที่ระบบกำหนดให้</span></>}
                action={<FontAwesomeIcon aria-hidden="true" className="mr-ds-2 h-3 w-3 shrink-0 text-arn-muted" icon={faLock} />}
              />
              <AccountField label="อีเมล" value={sampleAccountEmail} />
            </dl>
            <EditableAccountField
              editing={editingField === "gender"}
              field="gender"
              onClose={() => setEditingField(null)}
              onEdit={() => setEditingField("gender")}
            />
            <EditableAccountField
              editing={editingField === "birthDate"}
              field="birthDate"
              onClose={() => setEditingField(null)}
              onEdit={() => setEditingField("birthDate")}
            />
            <dl>
              <AccountField label="วันที่สมัครสมาชิก" value={<time dateTime="2026-09-01">1 กันยายน 2569</time>} />
            </dl>
            <DeleteAccountSection />
          </>
        )}

        {active === "security" && (
          <ul>
            {securityActions.map((action) => (
              <li className="border-t border-arn-border-strong" key={action.id}>
                <button aria-haspopup="dialog" className={rowClass} id={action.id} onClick={(event) => {
                  securityTrigger.current = event.currentTarget;
                  setSecurityAction(action);
                }} type="button">
                  <ActionLabel description={action.description} icon={action.icon} title={action.title} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {active === "notifications" && <NotificationSettings />}
      </section>

      {securityAction && <SecurityDialog accountEmail={sampleAccountEmail} action={securityAction.id} icon={securityAction.icon} onClose={() => {
        setSecurityAction(null);
        securityTrigger.current?.focus();
      }} title={securityAction.title} />}
    </div>
  );
}

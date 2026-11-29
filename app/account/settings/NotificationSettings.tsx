"use client";

import { useEffect, useState, type FormEvent } from "react";
import { faBell, faBookOpen, faCalendarDays, faCommentDots, faEnvelope, faMessage, faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const groups = [
  {
    title: "ช่องทางการแจ้งเตือน",
    options: [
      { id: "website", title: "บนเว็บไซต์", description: "ดูการแจ้งเตือนจากไอคอนกระดิ่งใน ARN SPACE", icon: faBell, enabled: true },
      { id: "email", title: "อีเมล", description: "รับการแจ้งเตือนผ่านอีเมลที่ผูกกับบัญชี", icon: faEnvelope, enabled: false },
    ],
  },
  {
    title: "ประเภทการแจ้งเตือน",
    options: [
      { id: "story-updates", title: "ตอนใหม่จากเรื่องที่ติดตาม", description: "เมื่อเรื่องที่คุณติดตามเผยแพร่ตอนใหม่", icon: faBookOpen, enabled: true },
      { id: "messages", title: "ข้อความส่วนตัว", description: "เมื่อมีข้อความใหม่ในกล่องข้อความของคุณ", icon: faMessage, enabled: true },
      { id: "replies", title: "ความคิดเห็นและการตอบกลับ", description: "เมื่อมีคนตอบกลับความคิดเห็นหรือกล่าวถึงคุณในชุมชน", icon: faCommentDots, enabled: true },
      { id: "community-events", title: "กิจกรรมชุมชน", description: "เมื่อเปิดกิจกรรมใหม่หรือกิจกรรมที่คุณเข้าร่วมมีความคืบหน้า", icon: faCalendarDays, enabled: true },
      { id: "recommendations", title: "เรื่องแนะนำ", description: "รับเรื่องน่าอ่านตามหมวดที่คุณสนใจ", icon: faStar, enabled: false },
    ],
  },
] as const;

type PreferenceId = (typeof groups)[number]["options"][number]["id"];
type Preferences = Record<PreferenceId, boolean>;

const storageKey = "arnspace-notification-preferences";
const options = [...groups[0].options, ...groups[1].options];
const defaultPreferences = Object.fromEntries(options.map(({ id, enabled }) => [id, enabled])) as Preferences;

function readPreferences(): Preferences {
  const preferences = { ...defaultPreferences };
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
    if (stored && typeof stored === "object") {
      for (const { id } of options) {
        const value: unknown = (stored as Record<string, unknown>)[id];
        if (typeof value === "boolean") preferences[id] = value;
      }
    }
  } catch {
    return preferences;
  }
  return preferences;
}

export default function NotificationSettings() {
  const [saved, setSaved] = useState(defaultPreferences);
  const [draft, setDraft] = useState(defaultPreferences);
  const [status, setStatus] = useState<"saved" | "error" | null>(null);
  const changes = options.filter(({ id }) => draft[id] !== saved[id]);

  useEffect(() => {
    const preferences = readPreferences();
    setSaved(preferences);
    setDraft(preferences);
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changes.length === 0) return;
    const preferences = readPreferences();
    for (const { id } of changes) preferences[id] = draft[id];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      setStatus("error");
      return;
    }
    setSaved(preferences);
    setDraft(preferences);
    setStatus("saved");
  }

  return (
    <form className="space-y-ds-5" onSubmit={save}>
      {groups.map(({ title, options }) => (
        <fieldset className="min-w-0" key={title}>
          <legend className="mb-ds-2 text-ds-h3">{title}</legend>
          <div className="divide-y divide-arn-border-strong border-y border-arn-border-strong">
            {options.map(({ id, title, description, icon }) => (
              <label className="group flex min-h-[76px] cursor-pointer items-center gap-ds-3 rounded-ds-sm py-ds-3 transition-colors hover:bg-arn-surface sm:px-ds-2" key={id}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ds-md bg-arn-surface text-arn-muted group-hover:text-arn-accent">
                  <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-ds-body font-semibold" id={`notification-${id}-label`}>{title}</span>
                  <span className="mt-ds-1 block text-ds-body-sm text-arn-muted" id={`notification-${id}-description`}>{description}</span>
                </span>
                <input
                  aria-describedby={`notification-${id}-description`}
                  aria-labelledby={`notification-${id}-label`}
                  checked={draft[id]}
                  className="peer sr-only"
                  id={`notification-${id}`}
                  onChange={(event) => {
                    const checked = event.currentTarget.checked;
                    setDraft((current) => ({ ...current, [id]: checked }));
                    setStatus(null);
                  }}
                  role="switch"
                  type="checkbox"
                />
                <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full border border-arn-border-strong bg-arn-soft transition-colors after:absolute after:left-1 after:top-1/2 after:h-4 after:w-4 after:-translate-y-1/2 after:rounded-full after:bg-arn-muted after:transition-transform after:content-[''] peer-checked:border-arn-accent peer-checked:bg-arn-accent peer-checked:after:translate-x-5 peer-checked:after:bg-arn-accent-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-arn-accent motion-reduce:transition-none motion-reduce:after:transition-none" />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center justify-end gap-ds-2">
        {status === "saved" && <p className="mr-auto text-ds-body-sm text-arn-accent" role="status">บันทึกการตั้งค่าการแจ้งเตือนแล้ว</p>}
        {status === "error" && <p className="mr-auto text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">บันทึกการตั้งค่าไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
        {changes.length > 0 && (
          <button className="ds-button-secondary min-h-11 px-ds-4" onClick={() => { setDraft(saved); setStatus(null); }} type="button">ยกเลิก</button>
        )}
        <button className="ds-button-primary min-h-11 px-ds-4 disabled:cursor-not-allowed disabled:border-arn-border disabled:bg-arn-soft disabled:text-arn-muted" disabled={changes.length === 0} type="submit">บันทึกการตั้งค่า</button>
      </div>
    </form>
  );
}

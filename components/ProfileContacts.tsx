"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { faFacebookF, faInstagram, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faArrowUpRightFromSquare, faEnvelope, faIdCard, faSliders } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const storageKey = "arnspace-reader-contacts";
const platforms = [
  { id: "facebook", label: "Facebook", icon: faFacebookF, placeholder: "facebook.com/ชื่อโปรไฟล์", hosts: ["facebook.com"] },
  { id: "instagram", label: "Instagram", icon: faInstagram, placeholder: "instagram.com/ชื่อโปรไฟล์", hosts: ["instagram.com"] },
  { id: "x", label: "X", icon: faXTwitter, placeholder: "x.com/ชื่อโปรไฟล์", hosts: ["x.com", "twitter.com"] },
  { id: "email", label: "อีเมล", icon: faEnvelope, placeholder: "name@example.com", hosts: [] },
] as const;

type Platform = (typeof platforms)[number];
type Contact = { value: string; visible: boolean };
type Contacts = Partial<Record<Platform["id"], Contact>>;
const emptyContact: Contact = { value: "", visible: false };

function contactHref(platform: Platform, input: string) {
  const value = input.trim();
  if (!value) return null;
  if (platform.id === "email") {
    return /^[^\s@?#%]+@[^\s@?#%]+\.[^\s@?#%]+$/.test(value)
      ? `mailto:${encodeURIComponent(value).replace("%40", "@")}` : null;
  }
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const hostname = url.hostname.replace(/^(www|m|mobile)\./, "");
    if (!platform.hosts.some(host => host === hostname) || url.username || url.password || url.port || url.pathname === "/") return null;
    url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}

function readContacts(): Contacts {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? "{}") as Contacts | null;
    const contacts: Contacts = {};
    for (const { id } of platforms) {
      const entry = stored?.[id];
      if (typeof entry?.value === "string") contacts[id] = { value: entry.value.slice(0, 200), visible: entry.visible === true };
    }
    return contacts;
  } catch {
    return {};
  }
}

export default function ProfileContacts({ publicPreview }: { publicPreview: boolean }) {
  const [contacts, setContacts] = useState<Contacts>({});
  const [draft, setDraft] = useState<Contacts>({});
  const [errors, setErrors] = useState<Partial<Record<Platform["id"], string>>>({});
  const [saveError, setSaveError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setContacts(readContacts());
    function syncContacts(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setContacts(readContacts());
    }
    window.addEventListener("storage", syncContacts);
    return () => window.removeEventListener("storage", syncContacts);
  }, []);

  const configured = platforms.flatMap(platform => {
    const contact = contacts[platform.id];
    if (!contact || (publicPreview && !contact.visible)) return [];
    const href = contactHref(platform, contact.value);
    return href ? [{ platform, contact, href }] : [];
  });

  function openEditor() {
    setDraft(contacts);
    setErrors({});
    setSaveError("");
    dialog.current?.showModal();
  }

  function updateContact(id: Platform["id"], update: Partial<Contact>) {
    setDraft(current => ({ ...current, [id]: { ...(current[id] ?? emptyContact), ...update } }));
    setErrors(current => ({ ...current, [id]: undefined }));
    setSaveError("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Contacts = {};
    const nextErrors: typeof errors = {};
    for (const platform of platforms) {
      const contact = draft[platform.id] ?? emptyContact;
      const value = contact.value.trim();
      if (!value && !contact.visible) continue;
      if (!contactHref(platform, value)) {
        nextErrors[platform.id] = platform.id === "email" ? "กรุณากรอกอีเมลให้ถูกต้อง" : `กรุณากรอกลิงก์โปรไฟล์ ${platform.label}`;
        continue;
      }
      next[platform.id] = { value, visible: contact.visible };
    }
    setErrors(nextErrors);
    const firstError = platforms.find(({ id }) => nextErrors[id]);
    if (firstError) {
      event.currentTarget.querySelector<HTMLInputElement>(`#profile-contact-${firstError.id}`)?.focus();
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setContacts(next);
      dialog.current?.close();
    } catch {
      setSaveError("บันทึกช่องทางการติดต่อไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  if (publicPreview && configured.length === 0) return null;

  return (
    <>
      <section aria-labelledby="profile-contacts-title" className="ds-card space-y-ds-3 p-ds-4">
        <div className="flex flex-wrap items-center justify-between gap-ds-2">
          <h2 className="flex items-center gap-ds-2 text-ds-h3" id="profile-contacts-title">
            <FontAwesomeIcon aria-hidden="true" className="text-arn-accent-soft" icon={faIdCard} />
            ช่องทางการติดต่อ
          </h2>
          {!publicPreview && (
            <button aria-haspopup="dialog" className="ds-button-secondary min-h-11 gap-ds-2 px-ds-3" onClick={openEditor} ref={trigger} type="button">
              <FontAwesomeIcon aria-hidden="true" icon={faSliders} />จัดการ
            </button>
          )}
        </div>
        {configured.length > 0 ? (
          <ul className="grid gap-ds-2">
            {configured.map(({ platform, contact, href }) => (
              <li className="min-w-0" key={platform.id}>
                <Link className="ds-focus flex min-h-11 items-center gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface px-ds-3 py-ds-2 hover:border-arn-border-strong" href={href} prefetch={false} rel={platform.id === "email" ? undefined : "noopener noreferrer"} target={platform.id === "email" ? undefined : "_blank"}>
                  <FontAwesomeIcon aria-hidden="true" className="w-4 shrink-0 text-arn-accent-soft" icon={platform.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-ds-body-sm font-medium">{platform.label}</span>
                    <span className="block break-all text-ds-meta text-arn-muted">{contact.value}</span>
                  </span>
                  {!publicPreview && <span className="text-ds-meta text-arn-muted">{contact.visible ? "เปิดแสดง" : "ซ่อนอยู่"}</span>}
                  <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted" icon={faArrowUpRightFromSquare} />
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-ds-body-sm text-arn-muted">เพิ่มลิงก์โซเชียลหรืออีเมล แล้วเลือกได้ว่าจะแสดงช่องทางไหนบนหน้าสาธารณะ</p>}
      </section>
      {!publicPreview && (
        <dialog aria-labelledby="profile-contacts-dialog-title" className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-6" onClose={() => trigger.current?.focus()} ref={dialog}>
          <form className="space-y-ds-4" noValidate onSubmit={save}>
            <div>
              <h2 className="text-ds-h2" id="profile-contacts-dialog-title">จัดการช่องทางการติดต่อ</h2>
              <p className="mt-ds-1 text-ds-body-sm text-arn-muted">เลือกช่องทางที่ต้องการแสดงบนหน้าสาธารณะ</p>
            </div>
            {platforms.map(platform => {
              const contact = draft[platform.id] ?? emptyContact;
              const id = `profile-contact-${platform.id}`;
              return (
                <div className="space-y-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3" key={platform.id}>
                  <label className="flex items-center gap-ds-2 text-ds-body-sm font-medium" htmlFor={id}>
                    <FontAwesomeIcon aria-hidden="true" className="w-4 text-arn-accent-soft" icon={platform.icon} />{platform.label}
                  </label>
                  <input aria-describedby={errors[platform.id] ? `${id}-error` : undefined} aria-invalid={Boolean(errors[platform.id])} className="ds-input min-h-11 w-full px-ds-3 text-ds-body-sm" id={id} inputMode={platform.id === "email" ? "email" : "url"} maxLength={200} onChange={event => updateContact(platform.id, { value: event.target.value })} placeholder={platform.placeholder} type={platform.id === "email" ? "email" : "text"} value={contact.value} />
                  {errors[platform.id] && <p className="text-ds-meta text-[var(--arn-status-danger)]" id={`${id}-error`} role="alert">{errors[platform.id]}</p>}
                  <label className="flex min-h-11 cursor-pointer items-center justify-between gap-ds-2 text-ds-body-sm text-arn-muted">
                    <span>แสดงบนหน้าสาธารณะ<span className="sr-only">สำหรับ {platform.label}</span></span>
                    <input checked={contact.visible} className="peer sr-only" onChange={event => updateContact(platform.id, { visible: event.target.checked })} role="switch" type="checkbox" />
                    <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full border border-arn-border-strong bg-arn-raised after:absolute after:left-1 after:top-1/2 after:h-4 after:w-4 after:-translate-y-1/2 after:rounded-full after:bg-arn-muted after:transition-transform after:content-[''] peer-checked:border-arn-accent peer-checked:bg-arn-accent peer-checked:after:translate-x-5 peer-checked:after:bg-arn-accent-ink peer-focus-visible:ring-2 peer-focus-visible:ring-arn-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-arn-canvas" />
                  </label>
                </div>
              );
            })}
            {saveError && <p className="text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{saveError}</p>}
            <div className="flex flex-wrap justify-end gap-ds-2">
              <button className="ds-button-secondary min-h-11 px-ds-4" onClick={() => dialog.current?.close()} type="button">ยกเลิก</button>
              <button className="ds-button-primary min-h-11 px-ds-4" type="submit">บันทึกช่องทางการติดต่อ</button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}

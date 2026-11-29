"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { faCircleCheck, faDesktop, faMobileScreen, faXmark, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import qrcode from "qrcode-generator";
import { AppleIcon, EyeIcon, FacebookIcon, GoogleIcon, LineIcon } from "@/app/login/AuthIcons";
import { setStoredAuthState } from "@/components/useHomeAuth";

export type SecurityAction = "password" | "two-factor" | "linked-accounts" | "devices" | "sign-out-all";

const inputClass = "ds-input block min-h-11 w-full min-w-0 px-ds-3 text-ds-body";
const primaryButton = "ds-button-primary min-h-11 px-ds-4 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "ds-button-secondary min-h-11 px-ds-4";
const dangerButton = "ds-button-primary min-h-11 border-[var(--arn-status-danger)] bg-[var(--arn-status-danger)] px-ds-4 text-arn-canvas hover:border-arn-text hover:bg-arn-text";
const twoFactorKey = "arnspace-security-two-factor";
const providersKey = "arnspace-security-providers";
const devicesKey = "arnspace-security-devices";
const saveError = "บันทึกการเปลี่ยนแปลงไม่สำเร็จ กรุณาลองอีกครั้ง";

function readSetting(key: string, fallback: string) {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveSetting(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function DialogActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-end gap-ds-2 border-t border-arn-border pt-ds-4">{children}</div>;
}

function SecurityError({ id, children }: { id?: string; children: ReactNode }) {
  return <p className="text-ds-body-sm text-[var(--arn-status-danger)]" id={id} role="alert">{children}</p>;
}

function SecuritySuccess({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <>
      <p className="flex items-center gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 text-ds-body text-arn-accent" role="status">
        <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faCircleCheck} />
        {children}
      </p>
      <DialogActions><button autoFocus className={primaryButton} onClick={onClose} type="button">เสร็จสิ้น</button></DialogActions>
    </>
  );
}

const passwordFields = [
  { name: "current", label: "รหัสผ่านปัจจุบัน", autoComplete: "current-password" },
  { name: "next", label: "รหัสผ่านใหม่", autoComplete: "new-password" },
  { name: "confirm", label: "ยืนยันรหัสผ่านใหม่", autoComplete: "new-password" },
] as const;

function PasswordForm({ close }: { close: () => void }) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const next = String(fields.get("next") ?? "");
    if (next.length < 6) {
      setError("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
    } else if (next === fields.get("current")) {
      setError("กรุณาใช้รหัสผ่านใหม่ที่ต่างจากรหัสผ่านปัจจุบัน");
    } else if (next !== fields.get("confirm")) {
      setError("รหัสผ่านใหม่และรหัสผ่านที่ยืนยันไม่ตรงกัน");
    } else {
      setSaved(true);
    }
  }

  if (saved) return <SecuritySuccess onClose={close}>เปลี่ยนรหัสผ่านเรียบร้อยแล้ว</SecuritySuccess>;

  return (
    <form className="space-y-ds-4" onChange={() => setError("")} onSubmit={submit}>
      <p className="text-ds-body-sm text-arn-muted">ยืนยันรหัสผ่านปัจจุบันและตั้งรหัสผ่านใหม่สำหรับบัญชี ARN SPACE ของคุณ</p>
      {passwordFields.map(({ autoComplete, label, name }) => (
        <div className="space-y-ds-1" key={name}>
          <label className="block text-ds-body-sm" htmlFor={`security-password-${name}`}>{label}</label>
          <input aria-describedby={name === "next" ? "security-password-hint" : undefined} autoComplete={autoComplete} className={inputClass} id={`security-password-${name}`} minLength={name === "next" ? 6 : undefined} name={name} required type={visible ? "text" : "password"} />
          {name === "next" && <p className="text-ds-body-sm text-arn-muted" id="security-password-hint">อย่างน้อย 6 ตัวอักษร</p>}
        </div>
      ))}
      <button aria-pressed={visible} className="ds-focus inline-flex min-h-11 items-center gap-ds-2 rounded-ds-sm text-ds-body-sm text-arn-muted hover:text-arn-accent" onClick={() => setVisible(!visible)} type="button">
        <EyeIcon visible={visible} /> {visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
      </button>
      {error && <SecurityError>{error}</SecurityError>}
      <DialogActions>
        <button className={secondaryButton} onClick={close} type="button">ยกเลิก</button>
        <button className={primaryButton} type="submit">บันทึกรหัสผ่าน</button>
      </DialogActions>
    </form>
  );
}

function authenticatorKey(secret: Uint8Array) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = Array.from(secret, (byte) => byte.toString(2).padStart(8, "0")).join("");
  let key = "";
  for (let index = 0; index < bits.length; index += 5) {
    key += alphabet[Number.parseInt(bits.slice(index, index + 5), 2)];
  }
  return key;
}

function AuthenticatorQr({ accountEmail, setupKey }: { accountEmail: string; setupKey: string }) {
  const { src, size } = useMemo(() => {
    const issuer = encodeURIComponent("ARN SPACE");
    const account = encodeURIComponent(accountEmail);
    const uri = `otpauth://totp/${issuer}:${account}?secret=${setupKey}&issuer=${issuer}`;
    const qr = qrcode(0, "M");
    qr.addData(uri);
    qr.make();
    const moduleSize = 4;
    const margin = 4 * moduleSize;
    return {
      src: qr.createDataURL(moduleSize, margin),
      size: qr.getModuleCount() * moduleSize + 2 * margin,
    };
  }, [accountEmail, setupKey]);

  return <Image alt="QR สำหรับตั้งค่าแอป Authenticator" className="mx-auto h-auto max-w-full rounded-ds-sm" height={size} loading="eager" src={src} unoptimized width={size} />;
}

// RFC 6238 uses the RFC 4226 truncation with a 30-second counter.
async function checkAuthenticatorCode(secret: Uint8Array<ArrayBuffer>, code: string) {
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const counter = Math.floor(Date.now() / 30_000);

  for (const step of [counter, counter - 1]) {
    const input = new DataView(new ArrayBuffer(8));
    input.setBigUint64(0, BigInt(step));
    const digest = new DataView(await crypto.subtle.sign("HMAC", key, input));
    const offset = digest.getUint8(digest.byteLength - 1) & 0x0f;
    const value = (digest.getUint32(offset) & 0x7fffffff) % 1_000_000;
    if (String(value).padStart(6, "0") === code) return true;
  }
  return false;
}

function TwoFactorSettings({ accountEmail, close }: { accountEmail: string; close: () => void }) {
  const [enabled, setEnabled] = useState(() => readSetting(twoFactorKey, "off") === "on");
  const [secret, setSecret] = useState<Uint8Array<ArrayBuffer> | null>(null);
  const [disabling, setDisabling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function changeEnabled(value: boolean) {
    if (!saveSetting(twoFactorKey, value ? "on" : "off")) {
      setError(saveError);
      return;
    }
    setEnabled(value);
    setSecret(null);
    setDisabling(false);
    setStatus(value ? "เปิดการยืนยันสองขั้นตอนแล้ว" : "ปิดการยืนยันสองขั้นตอนแล้ว");
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!secret || busy) return;
    const form = event.currentTarget;
    const code = String(new FormData(form).get("code") ?? "").trim();
    setError("");
    setBusy(true);
    try {
      const valid = await checkAuthenticatorCode(secret, code);
      if (!form.isConnected) return;
      if (valid) changeEnabled(true);
      else setError("รหัสยืนยันไม่ถูกต้องหรือหมดอายุ กรุณาใช้รหัสล่าสุดจากแอป");
    } catch {
      if (form.isConnected) setError("ตรวจสอบรหัสยืนยันไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      if (form.isConnected) setBusy(false);
    }
  }

  if (status) return <SecuritySuccess onClose={close}>{status}</SecuritySuccess>;

  if (secret) {
    const setupKey = authenticatorKey(secret);
    return (
      <form className="space-y-ds-4" onSubmit={verify}>
        <div className="space-y-ds-2">
          <h3 className="text-ds-h3">สแกน QR ด้วยแอป Authenticator</h3>
          <p className="text-ds-body-sm text-arn-muted">เปิดแอป Authenticator เลือกเพิ่มบัญชี แล้วสแกน QR ด้านล่าง</p>
        </div>
        <AuthenticatorQr accountEmail={accountEmail} setupKey={setupKey} />
        <details className="rounded-ds-md border border-arn-border bg-arn-surface">
          <summary className="ds-focus min-h-11 cursor-pointer rounded-ds-md px-ds-3 py-ds-3 text-ds-body-sm text-arn-muted hover:text-arn-accent">สแกนไม่ได้? ใช้คีย์ตั้งค่า</summary>
          <div className="space-y-ds-2 px-ds-3 pb-ds-3">
            <p className="text-ds-body-sm text-arn-muted">เลือกป้อนคีย์ด้วยตนเองในแอป ตั้งชื่อบัญชีเป็น ARN SPACE แล้วเลือกประเภทตามเวลา (Time-based)</p>
            <code className="block select-all break-all text-ds-body text-arn-text" id="security-setup-key">{setupKey}</code>
          </div>
        </details>
        <div className="space-y-ds-1">
          <label className="block text-ds-body-sm" htmlFor="security-auth-code">รหัสยืนยัน 6 หลักจากแอป</label>
          <input aria-describedby={error ? "security-auth-error" : undefined} aria-invalid={Boolean(error)} autoComplete="one-time-code" className={inputClass} id="security-auth-code" inputMode="numeric" maxLength={6} name="code" onChange={() => setError("")} pattern="[0-9]{6}" required />
        </div>
        {error && <SecurityError id="security-auth-error">{error}</SecurityError>}
        <DialogActions>
          <button className={secondaryButton} disabled={busy} onClick={() => { setSecret(null); setError(""); }} type="button">ย้อนกลับ</button>
          <button className={primaryButton} disabled={busy} type="submit">{busy ? "กำลังตรวจสอบ…" : "ยืนยันและเปิดใช้งาน"}</button>
        </DialogActions>
      </form>
    );
  }

  if (disabling) {
    return (
      <>
        <div className="space-y-ds-1">
          <h3 className="text-ds-h3">ปิดการยืนยันสองขั้นตอน?</h3>
          <p className="text-ds-body-sm text-arn-muted">การปิดจะนำขั้นตอนยืนยันด้วยรหัสจากแอปออกจากการเข้าสู่ระบบ</p>
        </div>
        {error && <SecurityError>{error}</SecurityError>}
        <DialogActions>
          <button autoFocus className={secondaryButton} onClick={() => { setDisabling(false); setError(""); }} type="button">ยกเลิก</button>
          <button className={dangerButton} onClick={() => changeEnabled(false)} type="button">ปิดการยืนยันสองขั้นตอน</button>
        </DialogActions>
      </>
    );
  }

  return (
    <>
      <p className="text-ds-body-sm text-arn-muted">เพิ่มการยืนยันอีกขั้นด้วยรหัสจากแอปยืนยันตัวตนเมื่อเข้าสู่ระบบ</p>
      <div className="flex flex-wrap items-center justify-between gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 text-ds-body-sm">
        <span>แอปยืนยันตัวตน</span>
        <span className={enabled ? "text-arn-accent" : "text-arn-muted"}>{enabled ? "เปิดใช้งาน" : "ยังไม่ได้เปิดใช้งาน"}</span>
      </div>
      {error && <SecurityError>{error}</SecurityError>}
      <DialogActions>
        <button className={secondaryButton} onClick={close} type="button">ปิด</button>
        {enabled ? (
          <button className={secondaryButton} onClick={() => setDisabling(true)} type="button">ปิดการยืนยันสองขั้นตอน</button>
        ) : (
          <button className={primaryButton} onClick={() => {
            if (!globalThis.crypto?.subtle) {
              setError("เปิดหน้านี้ผ่านการเชื่อมต่อที่ปลอดภัยเพื่อตั้งค่าแอปยืนยันตัวตน");
              return;
            }
            setSecret(crypto.getRandomValues(new Uint8Array(20)));
          }} type="button">ตั้งค่าแอปยืนยันตัวตน</button>
        )}
      </DialogActions>
    </>
  );
}

const providers = [
  { name: "Google", Icon: GoogleIcon },
  { name: "LINE", Icon: LineIcon },
  { name: "Facebook", Icon: FacebookIcon },
  { name: "Apple", Icon: AppleIcon },
];

function LinkedAccounts({ close }: { close: () => void }) {
  const [linked, setLinked] = useState(() => readSetting(providersKey, "Google").split(","));
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const linkExists = selected !== null && linked.includes(selected);

  function updateProvider() {
    if (!selected) return;
    const next = linkExists ? linked.filter((name) => name !== selected) : [...linked, selected];
    if (!saveSetting(providersKey, next.filter(Boolean).join(","))) {
      setError(saveError);
      return;
    }
    setLinked(next);
    setNotice(linkExists ? `ยกเลิกการเชื่อมต่อ ${selected} แล้ว` : `เชื่อมต่อ ${selected} แล้ว`);
    setSelected(null);
  }

  if (selected) {
    return (
      <>
        <div className="space-y-ds-1">
          <h3 className="text-ds-h3">{linkExists ? "ยกเลิกการเชื่อมต่อ" : "เชื่อมต่อ"} {selected}?</h3>
          <p className="text-ds-body-sm text-arn-muted">{linkExists ? `หลังยกเลิกการเชื่อมต่อ ให้ใช้วิธีเข้าสู่ระบบอื่นที่ตั้งค่าไว้สำหรับบัญชี ARN SPACE` : `เชื่อมต่อ ${selected} เพื่อใช้เป็นอีกวิธีในการเข้าสู่ระบบ ARN SPACE`}</p>
        </div>
        {error && <SecurityError>{error}</SecurityError>}
        <DialogActions>
          <button autoFocus className={secondaryButton} onClick={() => { setSelected(null); setError(""); }} type="button">ย้อนกลับ</button>
          <button className={linkExists ? dangerButton : primaryButton} onClick={updateProvider} type="button">{linkExists ? "ยกเลิกการเชื่อมต่อ" : "ยืนยันการเชื่อมต่อ"}</button>
        </DialogActions>
      </>
    );
  }

  return (
    <>
      <p className="text-ds-body-sm text-arn-muted">จัดการบัญชีที่คุณใช้เข้าสู่ระบบ ARN SPACE</p>
      <ul className="divide-y divide-arn-border">
        {providers.map(({ name, Icon }) => {
          const connected = linked.includes(name);
          return (
            <li className="flex flex-wrap items-center justify-between gap-ds-2 py-ds-3" key={name}>
              <div className="flex items-center gap-ds-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ds-md bg-arn-surface"><Icon /></span>
                <div><p className="text-ds-body font-medium">{name}</p><p className={`text-ds-body-sm ${connected ? "text-arn-accent" : "text-arn-muted"}`}>{connected ? "เชื่อมต่อแล้ว" : "ยังไม่ได้เชื่อมต่อ"}</p></div>
              </div>
              <button aria-label={`${connected ? "ยกเลิกการเชื่อมต่อ" : "เชื่อมต่อ"} ${name}`} className={secondaryButton} onClick={() => { setSelected(name); setNotice(""); }} type="button">{connected ? "ยกเลิกการเชื่อมต่อ" : "เชื่อมต่อ"}</button>
            </li>
          );
        })}
      </ul>
      {notice && <p className="text-ds-body-sm text-arn-accent" role="status">{notice}</p>}
      <DialogActions><button className={secondaryButton} onClick={close} type="button">ปิด</button></DialogActions>
    </>
  );
}

const otherDevices = [
  { id: "iphone", title: "iPhone · Safari", detail: "ใช้งานล่าสุดเมื่อวาน", icon: faMobileScreen },
  { id: "mac", title: "macOS · Chrome", detail: "ใช้งานล่าสุด 3 วันที่แล้ว", icon: faDesktop },
];
const currentDevice = { id: "current", title: "เบราว์เซอร์นี้", detail: "กำลังใช้งานอยู่", icon: faDesktop };

function Devices({ close }: { close: () => void }) {
  const [active, setActive] = useState(() => readSetting(devicesKey, otherDevices.map(({ id }) => id).join(",")).split(","));
  const [selected, setSelected] = useState<(typeof otherDevices)[number] | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function signOutDevice() {
    if (!selected) return;
    const next = active.filter((id) => id !== selected.id);
    if (!saveSetting(devicesKey, next.join(","))) {
      setError(saveError);
      return;
    }
    setActive(next);
    setNotice(`ออกจากระบบบน ${selected.title} แล้ว`);
    setSelected(null);
  }

  if (selected) {
    return (
      <>
        <div className="space-y-ds-1">
          <h3 className="text-ds-h3">ออกจากระบบบน {selected.title}?</h3>
          <p className="text-ds-body-sm text-arn-muted">อุปกรณ์นี้จะต้องเข้าสู่ระบบใหม่เพื่อใช้งานบัญชี ARN SPACE</p>
        </div>
        {error && <SecurityError>{error}</SecurityError>}
        <DialogActions>
          <button autoFocus className={secondaryButton} onClick={() => { setSelected(null); setError(""); }} type="button">ย้อนกลับ</button>
          <button className={dangerButton} onClick={signOutDevice} type="button">ออกจากระบบอุปกรณ์นี้</button>
        </DialogActions>
      </>
    );
  }

  return (
    <>
      <p className="text-ds-body-sm text-arn-muted">ตรวจสอบอุปกรณ์ที่เข้าสู่ระบบด้วยบัญชีของคุณ และออกจากระบบบนอุปกรณ์ที่คุณไม่รู้จักหรือเลิกใช้งานแล้ว</p>
      <ul className="divide-y divide-arn-border">
        {[currentDevice, ...otherDevices.filter(({ id }) => active.includes(id))].map((device) => (
          <li className="flex flex-wrap items-center justify-between gap-ds-2 py-ds-3" key={device.id}>
            <div className="flex min-w-0 items-center gap-ds-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ds-md bg-arn-surface text-arn-muted"><FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={device.icon} /></span>
              <div><p className="text-ds-body font-medium">{device.title}</p><p className="text-ds-body-sm text-arn-muted">{device.detail}</p></div>
            </div>
            {device.id === currentDevice.id ? (
              <span className="text-ds-body-sm text-arn-accent">อุปกรณ์ปัจจุบัน</span>
            ) : (
              <button aria-label={`ออกจากระบบบน ${device.title}`} className={secondaryButton} onClick={() => { setSelected(device); setNotice(""); }} type="button">ออกจากระบบ</button>
            )}
          </li>
        ))}
      </ul>
      {notice && <p className="text-ds-body-sm text-arn-accent" role="status">{notice}</p>}
      <DialogActions><button className={secondaryButton} onClick={close} type="button">ปิด</button></DialogActions>
    </>
  );
}

function SignOutAll({ close }: { close: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");

  function signOut() {
    try {
      window.localStorage.setItem(devicesKey, "");
      setStoredAuthState(false);
    } catch {
      setError("ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง");
      return;
    }
    router.replace("/login?returnTo=%2Faccount%2Fsettings");
  }

  return (
    <>
      <div className="space-y-ds-2 text-ds-body text-arn-muted">
        <p>เซสชันที่ใช้งานอยู่บนทุกอุปกรณ์จะสิ้นสุดลง รวมถึงอุปกรณ์ที่คุณใช้อยู่ขณะนี้</p>
        <p>คุณจะต้องเข้าสู่ระบบอีกครั้งเพื่อกลับมาใช้งาน ARN SPACE</p>
      </div>
      {error && <SecurityError>{error}</SecurityError>}
      <DialogActions>
        <button className={secondaryButton} onClick={close} type="button">ยกเลิก</button>
        <button className={dangerButton} onClick={signOut} type="button">ออกจากระบบทุกอุปกรณ์</button>
      </DialogActions>
    </>
  );
}

const dialogs = {
  password: PasswordForm,
  "two-factor": TwoFactorSettings,
  "linked-accounts": LinkedAccounts,
  devices: Devices,
  "sign-out-all": SignOutAll,
} satisfies Record<SecurityAction, unknown>;

export default function SecurityDialog({ accountEmail, action, icon, onClose, title }: {
  accountEmail: string;
  action: SecurityAction;
  icon: IconDefinition;
  onClose: () => void;
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Body = dialogs[action];

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog aria-labelledby="account-security-dialog-title" className="ds-section fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/70 sm:p-ds-6" onClose={onClose} ref={dialog}>
      <header className="mb-ds-4 flex items-center gap-ds-3 border-b border-arn-border pb-ds-4">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-ds-md bg-arn-surface ${action === "sign-out-all" ? "text-[var(--arn-status-danger)]" : "text-arn-accent"}`}>
          <FontAwesomeIcon aria-hidden="true" className="h-5 w-5" icon={icon} />
        </span>
        <h2 className="min-w-0 flex-1 text-ds-h3 sm:text-ds-h2" id="account-security-dialog-title">{title}</h2>
        <button aria-label="ปิดหน้าต่าง" className="ds-button-secondary h-11 w-11 shrink-0" onClick={close} type="button">
          <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={faXmark} />
        </button>
      </header>
      <div className="space-y-ds-4"><Body accountEmail={accountEmail} close={close} /></div>
    </dialog>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFaceSmile, faXmark } from "@fortawesome/free-solid-svg-icons";
import styles from "./WriterComments.module.css";

const groups = [
  { name: "ใบหน้า", emojis: "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥳 🤩 🥹 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🤫 🤥 😶 😐 😑 🙄 😬 😮 😯 😲 🥱 😴 🤤 😪 😵 🤐 🤢 🤮 🤧 😷 🤒 🤕" },
  { name: "หัวใจและมือ", emojis: "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 🩷 🩵 🩶 💔 ❤️‍🔥 ❤️‍🩹 💕 💞 💓 💗 💖 💘 💝 💟 ❣️ 💯 💢 💥 💫 💦 💬 🫶 🙌 👏 👍 👎 👊 ✊ 🤛 🤜 🤝 🙏 👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 💪 ✍️" },
  { name: "สัตว์และธรรมชาติ", emojis: "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦉 🦄 🐝 🦋 🐌 🐞 🐢 🐙 🐬 🐳 🐟 🦀 🐾 🌸 🌺 🌷 🌹 🌻 🌼 💐 🌿 🍀 🍁 🍂 🌱 🌲 🌳 🌵 🌈 ☀️ 🌤️ ☁️ 🌧️ ⛈️ ❄️ 🌊 🌙 ⭐ 🌟 ✨ 🔥" },
  { name: "อาหารและเครื่องดื่ม", emojis: "🍎 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥝 🥑 🍅 🥕 🌽 🥐 🍞 🧀 🍳 🥞 🧇 🥓 🍔 🍟 🍕 🌭 🥪 🌮 🍜 🍝 🍣 🍙 🍚 🍛 🍤 🥟 🍡 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍮 🍯 ☕ 🍵 🧋 🥤 🧃 🥛 🍺 🍻 🥂 🍷" },
  { name: "กิจกรรมและสิ่งของ", emojis: "🎉 🎊 🎈 🎁 🎀 🎂 🏆 🥇 🥈 🥉 🎯 🎮 🎲 🧩 🎨 🎬 🎤 🎧 🎼 🎵 🎶 🎹 🎸 ⚽ 🏀 🏐 🎾 🏸 🚀 ✈️ 🚗 🚲 🏡 🏰 📚 📖 📕 📗 📘 📙 📓 📝 ✏️ 🖊️ 🖋️ 🖌️ 💡 🔍 📷 💻 📱 ⌨️ 💌 📩 📬 🔔 ⏰ ⏳ 🔑 💎 👑 ✅ ☑️ ❌ ❓ ❗ 💲 🔖" },
];

type EmojiPickerProps = { showLabel?: boolean; inline?: boolean; closeOnInsert?: boolean } & (
  | { onInsert: (emoji: string) => void; value?: never; onChange?: never; inputRef?: never; maxLength?: never }
  | { onInsert?: never; value: string; onChange: (value: string) => void; inputRef: RefObject<HTMLTextAreaElement | null>; maxLength?: number }
);

export default function CommentEmojiPicker({ value = "", onChange, onInsert, inputRef, showLabel = false, maxLength = 1000, inline = false, closeOnInsert = false }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(0);
  const pickerId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selection = useRef({ start: 0, end: 0 });
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => { if (!containerRef.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { if (inline) event.preventDefault(); setOpen(false); triggerRef.current?.focus(); } };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape); };
  }, [inline, open]);
  const insert = (emoji: string) => {
    if (onInsert) {
      onInsert(emoji);
      setOpen(false);
      return;
    }
    const start = inputRef?.current?.selectionStart ?? selection.current.start;
    const end = inputRef?.current?.selectionEnd ?? selection.current.end;
    const next = value.slice(0, start) + emoji + value.slice(end);
    if (next.length > maxLength) return;
    onChange?.(next);
    if (closeOnInsert) setOpen(false);
    const cursor = start + emoji.length;
    selection.current = { start: cursor, end: cursor };
    requestAnimationFrame(() => { inputRef?.current?.focus(); inputRef?.current?.setSelectionRange(cursor, cursor); });
  };
  return <div className={showLabel || inline ? undefined : styles.emojiControl} ref={containerRef}>
    <button ref={triggerRef} type="button" aria-label="เลือกอีโมจิ" title="เลือกอีโมจิ" aria-expanded={open} aria-controls={open ? pickerId : undefined} className={showLabel ? `ds-button-secondary min-h-11 gap-ds-2 px-ds-3 ${inline ? "" : "sm:min-h-9"}` : inline ? "ds-button-secondary size-11" : undefined} onClick={() => {
      if (!open) selection.current = { start: inputRef?.current?.selectionStart ?? value.length, end: inputRef?.current?.selectionEnd ?? value.length };
      setOpen(current => !current);
    }}><FontAwesomeIcon icon={faFaceSmile} aria-hidden="true" className={showLabel ? "h-4 w-4 text-arn-accent-soft" : undefined} />{showLabel && "อีโมจิ"}</button>
    {open && <div id={pickerId} className={`${styles.emojiPicker}${inline ? " !static mt-ds-2 !w-full" : showLabel ? " !bottom-full mb-ds-2 max-w-full" : ""}`} role="region" aria-label="เลือกอีโมจิ">
      <div className={styles.emojiHeading}><strong>เลือกอีโมจิ</strong><button type="button" aria-label="ปิดชุดอีโมจิ" onClick={() => { setOpen(false); triggerRef.current?.focus(); }}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button></div>
      <div className={styles.emojiCategories} role="group" aria-label="หมวดอีโมจิ">{groups.map((group, index) => <button key={group.name} type="button" aria-pressed={category === index} onClick={() => setCategory(index)}>{group.name}</button>)}</div>
      <div className={`${styles.emojiGrid}${showLabel ? " !grid-cols-6 sm:!grid-cols-8" : ""}`}>{groups[category].emojis.split(" ").map(emoji => <button key={emoji} type="button" aria-label={`แทรก ${emoji}`} onClick={() => insert(emoji)}>{emoji}</button>)}</div>
    </div>}
  </div>;
}

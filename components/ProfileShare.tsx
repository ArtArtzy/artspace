"use client";

import { useState } from "react";
import { faShareNodes } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function ProfileShare({ path, name }: { path: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  async function share() {
    const url = new URL(path, window.location.origin).href;
    setShareUrl("");
    setCopied(false);
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== "AbortError") setShareUrl(url);
    }
  }

  return (
    <>
      <button className="ds-button-secondary whitespace-nowrap" onClick={share} type="button">
        <FontAwesomeIcon aria-hidden="true" icon={faShareNodes} />
        <span aria-live="polite">{copied ? "คัดลอกลิงก์แล้ว" : "แชร์โปรไฟล์"}</span>
      </button>
      {shareUrl && <input aria-label="ลิงก์โปรไฟล์" className="ds-input min-h-11 w-full px-ds-3 text-ds-body-sm" onFocus={event => event.currentTarget.select()} readOnly value={shareUrl} />}
    </>
  );
}

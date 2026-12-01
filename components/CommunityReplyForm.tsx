"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import CommentEmojiPicker from "@/components/CommentEmojiPicker";
import CommunityImageAttachment from "@/components/CommunityImageAttachment";
import CommunityPostingIdentity from "@/components/CommunityPostingIdentity";
import CommunitySpoilerButton from "@/components/CommunitySpoilerButton";
import useHomeAuth from "@/components/useHomeAuth";
import usePostingIdentity from "@/components/usePostingIdentity";
import type { PostingIdentity } from "@/data/reader-profile";

const maxReplyLength = 1000;

type ReplyDraft = {
  body: string;
  image: File | null;
  identity: PostingIdentity;
};

type CommunityReplyFormProps = { compact?: boolean } & (
  | { postSlug: string; comment?: { id: string; author: string }; formId?: never; storyAction?: never; onSave?: (reply: ReplyDraft) => Promise<void> }
  | { postSlug?: never; comment?: { id: string; author: string }; formId: string; storyAction?: "comment" | "reply"; onSave: (reply: ReplyDraft) => Promise<void> });

export default function CommunityReplyForm({ postSlug, comment, formId: replyFormId, storyAction, onSave, compact = false }: CommunityReplyFormProps) {
  const isLoggedIn = useHomeAuth();
  const { identity, profiles } = usePostingIdentity();
  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const formId = replyFormId ?? (comment ? `community-reply-${comment.id}` : "community-reply");
  const isStoryComment = storyAction === "comment";
  const replyLabel = isStoryComment ? "แสดงความคิดเห็น" : storyAction === "reply" ? "ตอบกลับความคิดเห็น" : "ตอบกระทู้";
  const fieldLabel = comment ? `ตอบกลับ ${comment.author}` : isStoryComment ? "ข้อความความคิดเห็น" : `ข้อความ${replyLabel}`;
  const identityLabel = isStoryComment ? "แสดงความคิดเห็นในชื่อ" : comment || storyAction === "reply" ? "ตอบกลับในชื่อ" : "ตอบกระทู้ในชื่อ";
  const Container = comment ? "div" : "section";
  const Heading = isStoryComment ? "h3" : "h2";
  const canReply = !postSlug || isLoggedIn === true;
  const showForm = canReply && (!comment || isOpen);
  const canSubmit = Boolean(body.trim() || image);
  const actionLabel = comment ? "ส่งคำตอบกลับ" : "ส่งความเห็น";

  useEffect(() => {
    if (window.location.hash === `#${formId}`) setIsOpen(true);
  }, [formId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!showForm || !canSubmit || pending.current) return;
    if (onSave) {
      pending.current = true;
      setSaving(true);
      setError("");
      setConfirmation("");
      try {
        await onSave({ body: body.trim(), image, identity });
      } catch {
        setError("บันทึกความคิดเห็นในเบราว์เซอร์ไม่สำเร็จ กรุณาลองอีกครั้ง");
        return;
      } finally {
        pending.current = false;
        setSaving(false);
      }
    }
    setBody("");
    setImage(null);
    setConfirmation(onSave ? "ส่งความคิดเห็นแล้ว" : `${actionLabel}${image ? "พร้อมรูปภาพ" : ""}ในชื่อ ${identity.name} (${identity.role}) ในโหมดทดลองแล้ว`);
  }

  function updateBody(value: string) {
    setBody(value);
    setConfirmation("");
    setError("");
  }

  return (
    <Container className={comment ? "mt-ds-1 scroll-mt-24" : compact ? "scroll-mt-28 rounded-ds-md border border-arn-border bg-arn-raised p-ds-3" : "scroll-mt-24 border-t border-arn-border pt-ds-4"} id={formId} aria-labelledby={comment ? undefined : `${formId}-title`}>
      {!comment && <Heading className={compact ? "sr-only" : "text-ds-h3"} id={`${formId}-title`}>{replyLabel}</Heading>}
      {comment && canReply && (
        <button
          aria-controls={isOpen ? `${formId}-form` : undefined}
          aria-expanded={isOpen}
          aria-label={isOpen ? `ปิดฟอร์มตอบกลับ ${comment.author}` : fieldLabel}
          className="min-h-9 rounded-ds-sm text-ds-body-sm font-medium text-arn-accent-soft hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent"
          onClick={() => setIsOpen(!isOpen)}
          type="button"
        >
          {isOpen ? "ปิดฟอร์มตอบกลับ" : "ตอบกลับ"}
        </button>
      )}
      {showForm && (
        <form aria-label={fieldLabel} className={compact ? undefined : "mt-ds-3"} id={`${formId}-form`} onSubmit={submit}>
          <fieldset className="min-w-0 space-y-ds-3" disabled={saving}>
            <CommunityPostingIdentity identity={identity} label={identityLabel} profiles={profiles} />
            <label className="sr-only" htmlFor={`${formId}-body`}>{fieldLabel}</label>
            <textarea
              className="ds-input block w-full resize-y px-ds-3 py-ds-2 text-ds-body"
              id={`${formId}-body`}
              maxLength={maxReplyLength}
              onChange={(event) => updateBody(event.target.value)}
              placeholder={comment ? `พิมพ์คำตอบถึง ${comment.author}` : "พิมพ์ความคิดเห็นของคุณ"}
              ref={input}
              rows={3}
              value={body}
            />
            <CommunityImageAttachment
              id={`${formId}-image`}
              image={image}
              onChange={(file) => {
                setImage(file);
                setConfirmation("");
                setError("");
              }}
            >
              <CommunitySpoilerButton field={input} onChange={updateBody} />
              <CommentEmojiPicker inputRef={input} onChange={updateBody} showLabel value={body} />
              <button className="ds-button-primary ml-auto min-h-11 px-ds-4 disabled:cursor-not-allowed disabled:opacity-50" disabled={!canSubmit} type="submit">
                {saving ? "กำลังส่งความคิดเห็น" : actionLabel}
              </button>
            </CommunityImageAttachment>
          </fieldset>
          {error && <p className="mt-ds-3 text-ds-body-sm text-[var(--arn-status-danger)]" role="alert">{error}</p>}
          {confirmation && <p className="mt-ds-3 text-ds-body-sm text-arn-accent-soft" role="status">{confirmation}</p>}
        </form>
      )}
      {postSlug && isLoggedIn === false && (
        <Link
          aria-label={comment ? `เข้าสู่ระบบเพื่อตอบกลับ ${comment.author}` : undefined}
          className={comment ? "inline-flex min-h-9 items-center rounded-ds-sm text-ds-body-sm font-medium text-arn-accent-soft hover:text-arn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arn-accent" : "ds-button-secondary mt-ds-3 min-h-11 px-ds-4"}
          href={`/login?returnTo=${encodeURIComponent(`/community/posts/${postSlug}#${formId}`)}`}
        >
          {comment ? "ตอบกลับ" : "เข้าสู่ระบบเพื่อตอบกระทู้"}
        </Link>
      )}
    </Container>
  );
}

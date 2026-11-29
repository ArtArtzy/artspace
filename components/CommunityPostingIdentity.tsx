"use client";

import Image from "next/image";
import { setPostingIdentityId, type PostingIdentity } from "@/data/reader-profile";

export default function CommunityPostingIdentity({ identity, profiles, label, disabled }: {
  identity: PostingIdentity;
  profiles: PostingIdentity[];
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-ds-3 rounded-ds-lg border border-arn-border-strong bg-arn-raised p-ds-3 sm:p-ds-4">
      <div aria-live="polite" className="flex min-w-0 flex-1 items-center gap-ds-3">
        <Image alt="" className="h-11 w-11 shrink-0 rounded-full border border-arn-border-strong object-cover" height={44} src={identity.avatar} width={44} />
        <div className="min-w-0">
          <p className="text-ds-body-sm text-arn-muted">{label}</p>
          <div className="mt-ds-1 flex flex-wrap items-center gap-x-ds-2 gap-y-ds-1">
            <p className="min-w-0 break-words text-ds-body font-semibold text-arn-text">{identity.name}</p>
            <span className="rounded-full border border-arn-border-strong bg-arn-surface px-ds-2 py-ds-1 text-ds-meta text-arn-accent-soft">{identity.role}</span>
          </div>
        </div>
      </div>
      <label className="grid w-full max-w-full min-w-0 gap-ds-1 text-ds-meta text-arn-muted sm:w-44">
        เปลี่ยนโปรไฟล์
        <select className="ds-input min-h-11 w-full truncate px-ds-2 text-ds-body-sm disabled:opacity-50" disabled={disabled} onChange={(event) => setPostingIdentityId(event.target.value)} value={identity.id}>
          {profiles.map(({ id, name, role }) => <option key={id} value={id}>{role} · {name}</option>)}
        </select>
      </label>
    </div>
  );
}

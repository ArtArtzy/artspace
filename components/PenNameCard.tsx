import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export type PenNameStat = { label: string; value: string; title?: string };

export default function PenNameCard({ name, avatar, stats, action, footer, href }: {
  name: string;
  avatar: string;
  stats: PenNameStat[];
  action?: ReactNode;
  footer?: ReactNode;
  href?: string;
}) {
  return (
    <li className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-ds-2 gap-y-ds-2 rounded-ds-md border border-arn-border bg-arn-raised p-ds-3">
      <Image alt="" className="h-10 w-10 rounded-full object-cover" height={40} src={avatar} width={40} />
      {href ? (
        <Link className="ds-focus min-w-0 break-words rounded-ds-sm text-ds-body-sm font-medium hover:text-arn-accent-soft" href={href}>{name}</Link>
      ) : <span className="min-w-0 break-words text-ds-body-sm font-medium">{name}</span>}
      {action && <div className="col-start-3 row-start-1">{action}</div>}
      <dl className="col-span-3 row-start-2 grid grid-cols-2 gap-x-ds-2 gap-y-ds-2 border-t border-arn-border pt-ds-2 text-ds-body-sm">
        {stats.map(({ label, value, title }) => (
          <div key={label}>
            <dt className="text-ds-meta text-arn-muted">{label}</dt>
            <dd className="mt-ds-1 font-semibold tabular-nums" title={title}>{value}</dd>
          </div>
        ))}
      </dl>
      {footer && <div className="col-span-3 row-start-3">{footer}</div>}
    </li>
  );
}

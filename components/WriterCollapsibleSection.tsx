"use client";

import { useState, type ReactNode } from "react";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function WriterSectionTitle({ title, icon }: { title: string; icon: IconDefinition }) {
  return (
    <span className="flex min-w-0 items-center gap-ds-2 text-ds-h3 md:text-ds-h2">
      <FontAwesomeIcon icon={icon} className="h-4 w-4 shrink-0 text-arn-accent" aria-hidden="true" />
      {title}
    </span>
  );
}

export default function WriterCollapsibleSection({ id, title, icon, children }: {
  id: string; title: string; icon: IconDefinition; children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const headingId = `${id}-heading`;

  return (
    <section className="ds-card min-w-0 p-ds-4 md:p-ds-6" aria-labelledby={headingId}>
      <h2 id={headingId}>
        <button type="button" aria-expanded={expanded} aria-controls={id}
          className="ds-focus flex min-h-11 w-full items-center justify-between gap-ds-2 rounded-ds-md text-left hover:text-arn-accent-soft"
          onClick={() => setExpanded((open) => !open)}>
          <WriterSectionTitle title={title} icon={icon} />
          <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-ds-2 text-ds-body-sm text-arn-muted">
            {expanded ? "พับ" : "ขยาย"}
            <FontAwesomeIcon icon={faChevronDown} className={`h-3 w-3 ${expanded ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h2>
      <div id={id} hidden={!expanded}>{children}</div>
    </section>
  );
}

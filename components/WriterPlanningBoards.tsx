"use client";

import { useState } from "react";
import { faArrowDown, faArrowUp, faGripVertical } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { moveWriterScene, saveWriterPlanningEntry } from "@/data/writer-drafts";
import { compareSceneOrder, planningTools, type PlanningEntry } from "@/data/writer-planning";

const button = "min-h-11 px-ds-3 text-ds-body-sm";

export type PlanningChapters = { total: number; open: (chapter: number) => void };

export function PlanningChapter({ value, chapters }: { value?: string; chapters: PlanningChapters }) {
  if (!value) return null;
  const number = Number(value);
  const label = `ตอนที่ ${number.toLocaleString("th-TH")}`;
  if (number > chapters.total) return <span className="ds-chip px-ds-2">{label}</span>;
  return <button type="button" aria-haspopup="dialog" className={`ds-button-secondary ${button}`} onClick={() => chapters.open(number)}>{label}</button>;
}

export default function WriterPlanningBoards({ storyId, tool, entries, chapters, onEdit }: {
  storyId: string; tool: "timeline" | "scenes" | "continuity"; entries: PlanningEntry[];
  chapters: PlanningChapters; onEdit: (entry: PlanningEntry) => void;
}) {
  const [filter, setFilter] = useState("");
  const [draggedId, setDraggedId] = useState("");
  const [error, setError] = useState("");
  const chapterOptions = Array.from(new Set(entries.map(({ values }) => values.chapter))).sort((a, b) => Number(a) - Number(b));
  const activeFilter = tool === "scenes" && !chapterOptions.includes(filter) ? "" : filter;
  const visible = entries.filter(({ values }) => !activeFilter || (tool === "scenes" ? values.chapter === activeFilter : values.status === activeFilter));
  if (tool === "scenes") visible.sort(compareSceneOrder);
  if (tool === "timeline") visible.sort((a, b) => Number(a.values.order) - Number(b.values.order));

  function move(sourceId: string, targetId: string) {
    setDraggedId("");
    setError("");
    try { moveWriterScene(storyId, sourceId, targetId); }
    catch { setError("ย้ายฉากไม่สำเร็จ กรุณาลองอีกครั้ง"); }
  }

  function toggle(entry: PlanningEntry) {
    setError("");
    try {
      saveWriterPlanningEntry(storyId, "continuity", { ...entry.values, status: entry.values.status === "ตรวจแล้ว" ? "รอตรวจ" : "ตรวจแล้ว" }, entry.id);
    } catch { setError("อัปเดตสถานะไม่สำเร็จ กรุณาลองอีกครั้ง"); }
  }

  return (
    <div className="mt-ds-4 min-w-0">
      {tool !== "timeline" && entries.length > 0 && (
        <div className="mb-ds-4 flex flex-wrap items-end justify-between gap-ds-3">
          <label className="grid w-full min-w-0 gap-ds-1 text-ds-body-sm text-arn-muted sm:max-w-xs">
            {tool === "scenes" ? "แสดงฉากของตอน" : "แสดงตามสถานะ"}
            <select className="ds-input min-h-11 min-w-0 px-ds-3 text-ds-body" value={activeFilter} onChange={(event) => setFilter(event.target.value)}>
              <option value="">ทั้งหมด</option>
              {tool === "scenes" ? chapterOptions.map((chapter) => <option value={chapter} key={chapter}>ตอนที่ {chapter}</option>) : (
                <><option>รอตรวจ</option><option>ตรวจแล้ว</option></>
              )}
            </select>
          </label>
          {tool === "continuity" && <p className="text-ds-body-sm text-arn-muted" aria-live="polite">ตรวจแล้ว {entries.filter(({ values }) => values.status === "ตรวจแล้ว").length} / {entries.length} รายการ</p>}
        </div>
      )}
      {error && <p role="alert" className="mb-ds-3 text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
      {visible.length === 0 ? <p className="rounded-ds-md border border-dashed border-arn-border-strong bg-arn-surface p-ds-4 text-ds-body-sm text-arn-muted">{activeFilter ? "ไม่มีรายการในตัวกรองนี้" : planningTools[tool].empty}</p> : (
        <ol role="list" className={`grid gap-ds-3 ${tool === "timeline" ? "border-l border-arn-border-strong pl-ds-4 md:pl-ds-5" : ""}`}>
          {visible.map((entry, index) => {
            const values = entry.values;
            const EntryHeading = tool === "scenes" ? "h5" : "h4";
            const previous = visible[index - 1];
            const next = visible[index + 1];
            const canMoveUp = tool === "scenes" && previous?.values.chapter === values.chapter;
            const canMoveDown = tool === "scenes" && next?.values.chapter === values.chapter;
            const canDrop = tool === "scenes" && draggedId !== entry.id && visible.some((item) => item.id === draggedId && item.values.chapter === values.chapter);
            return (
              <li key={entry.id} className="relative min-w-0" onDragOver={canDrop ? (event) => event.preventDefault() : undefined}
                onDrop={canDrop ? (event) => { event.preventDefault(); move(draggedId, entry.id); } : undefined}>
                {tool === "scenes" && !canMoveUp && <h4 className="mb-ds-2 mt-ds-2 text-ds-h3">ตอนที่ {values.chapter}</h4>}
                {tool === "timeline" && <span aria-hidden="true" className="absolute -left-[21px] top-ds-5 h-2 w-2 rounded-full bg-arn-accent md:-left-[25px]" />}
                <div className={`rounded-ds-md border bg-arn-surface p-ds-3 md:p-ds-4 ${canDrop ? "border-arn-border-strong" : "border-arn-border"}`}>
                  <div className="flex min-w-0 flex-col items-start justify-between gap-ds-2 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1 break-words">
                      {tool === "timeline" && <p className="text-ds-meta text-arn-accent-soft">{values.when}</p>}
                      {tool === "scenes" && <p className="text-ds-meta text-arn-muted">ฉากที่ {values.order}</p>}
                      <EntryHeading className="text-ds-body font-medium">{values.title}</EntryHeading>
                      {tool === "continuity" && <p className="mt-ds-1 text-ds-meta text-arn-muted">{values.category}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-ds-2">
                      <PlanningChapter value={values.chapter} chapters={chapters} />
                      <button type="button" aria-haspopup="dialog" className={`ds-button-secondary ${button}`} aria-label={`แก้ไข ${values.title}`} onClick={() => onEdit(entry)}>แก้ไข</button>
                    </div>
                  </div>
                  {values.detail && <p className="mt-ds-3 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{values.detail}</p>}
                  {values.knowledge && <p className="mt-ds-2 break-words text-ds-body-sm"><span className="text-arn-accent-soft">ใครรู้อะไรในตอนนั้น</span> {values.knowledge}</p>}
                  {tool === "scenes" && <>
                    {(values.pov || values.location) && <p className="mt-ds-2 break-words text-ds-body-sm text-arn-muted">{[values.pov, values.location].filter(Boolean).join(" · ")}</p>}
                    <dl className="mt-ds-3 grid gap-ds-3 rounded-ds-md bg-arn-raised p-ds-3 text-ds-body-sm md:grid-cols-2">
                      <div className="min-w-0 break-words"><dt className="text-arn-accent-soft">เป้าหมายของฉาก</dt><dd className="mt-ds-1 whitespace-pre-wrap">{values.goal}</dd></div>
                      <div className="min-w-0 break-words"><dt className="text-arn-accent-soft">สิ่งที่เปลี่ยนเมื่อจบฉาก</dt><dd className="mt-ds-1 whitespace-pre-wrap">{values.turn}</dd></div>
                    </dl>
                    <div className="mt-ds-3 flex flex-wrap items-center gap-ds-2">
                      {(canMoveUp || canMoveDown) && <span draggable title="ลากเพื่อจัดลำดับฉาก" aria-hidden="true" onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", entry.id);
                        event.dataTransfer.effectAllowed = "move";
                        setDraggedId(entry.id);
                      }} onDragEnd={() => setDraggedId("")} className="hidden cursor-grab select-none p-ds-2 text-arn-muted md:inline-flex">
                        <FontAwesomeIcon icon={faGripVertical} className="pointer-events-none h-4 w-4" />
                      </span>}
                      <button type="button" className="ds-button-secondary h-11 w-11 disabled:opacity-40" aria-label={`เลื่อนฉากขึ้น ${values.title}`} disabled={!canMoveUp} onClick={() => move(entry.id, previous.id)}><FontAwesomeIcon icon={faArrowUp} className="h-4 w-4" aria-hidden="true" /></button>
                      <button type="button" className="ds-button-secondary h-11 w-11 disabled:opacity-40" aria-label={`เลื่อนฉากลง ${values.title}`} disabled={!canMoveDown} onClick={() => move(entry.id, next.id)}><FontAwesomeIcon icon={faArrowDown} className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                  </>}
                  {tool === "continuity" && <label className="mt-ds-2 flex min-h-11 w-fit cursor-pointer items-center gap-ds-2 text-ds-body-sm">
                    <input type="checkbox" className="h-4 w-4 accent-arn-accent" checked={values.status === "ตรวจแล้ว"} onChange={() => toggle(entry)} aria-label={`ตรวจแล้ว ${values.title}`} /> ตรวจแล้ว
                  </label>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

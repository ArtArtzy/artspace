"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { faChevronRight, faLightbulb, faPlus, faShareNodes, faUsers, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { deleteWriterPlanningEntry, saveWriterPlanningEntry, type WriterCharacter } from "@/data/writer-drafts";
import { cleanPlanningValues, isCharacterRelationship, isPlanningBoard, planningTools, type PlanningEntry, type PlanningTool } from "@/data/writer-planning";
import WriterPlanningBoards, { PlanningChapter, type PlanningChapters } from "./WriterPlanningBoards";
import WriterPlanningDelete from "./WriterPlanningDelete";
import WriterProjectCharacters, { CharacterPortrait } from "./WriterProjectCharacters";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const input = "ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const tools = [
  { id: "characters", title: "คลังตัวละคร", icon: faUsers },
  { id: "relationships", title: planningTools.relationships.title, icon: faShareNodes },
  { id: "foreshadowing", title: planningTools.foreshadowing.title, icon: faLightbulb },
] as const;

export default function WriterPlanningTools({ storyId, characters, entries, chapters }: {
  storyId: string; characters: WriterCharacter[]; entries: PlanningEntry[]; chapters: PlanningChapters;
}) {
  const [active, setActive] = useState<(typeof tools)[number]["id"]>("characters");
  return (
    <section className="ds-card min-w-0 p-ds-4 md:p-ds-6" aria-labelledby="project-planning-title">
      <h2 id="project-planning-title" className="text-ds-h3 md:text-ds-h2">เครื่องมือช่วยเขียน</h2>
      <div role="group" aria-label="เลือกเครื่องมือช่วยเขียน" className="mt-ds-4 grid grid-cols-2 gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface p-ds-2 md:grid-cols-3">
        {tools.map(({ id, title, icon }) => (
          <button key={id} type="button" aria-pressed={active === id} onClick={() => setActive(id)}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-ds-2 rounded-ds-md border px-ds-1 py-ds-2 text-center text-ds-body-sm transition-colors last:col-span-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arn-accent md:last:col-span-1 ${active === id ? "border-arn-border-strong bg-arn-raised font-medium text-arn-accent-soft" : "border-transparent text-arn-muted hover:bg-arn-raised hover:text-arn-text"}`}>
            <FontAwesomeIcon icon={icon} className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{title}</span>
          </button>
        ))}
      </div>
      <div className="mt-ds-5">
        {active === "characters" ? <WriterProjectCharacters storyId={storyId} characters={characters} entries={entries} /> : (
          <PlanningPanel key={active} storyId={storyId} tool={active} characters={characters} chapters={chapters}
            entries={entries.filter((entry) => entry.tool === active)} />
        )}
      </div>
    </section>
  );
}

function PlanningPanel({ storyId, tool, characters, entries, chapters }: {
  storyId: string; tool: PlanningTool; characters: WriterCharacter[]; entries: PlanningEntry[]; chapters: PlanningChapters;
}) {
  const [editing, setEditing] = useState<PlanningEntry | null>();
  const [focusCharacter, setFocusCharacter] = useState("");
  const definition = planningTools[tool];
  const isRelationshipMap = tool === "relationships";
  const needsCharacters = isRelationshipMap && characters.length < 2;
  const charactersById = new Map(characters.map((character) => [character.id, character]));
  const selectedCharacter = charactersById.has(focusCharacter) ? focusCharacter : "";
  const visibleEntries = selectedCharacter ? entries.filter((entry) => isCharacterRelationship(entry, selectedCharacter)) : entries;

  return (
    <section className="min-w-0" aria-labelledby="planning-panel-title">
      <header className="flex flex-wrap items-center justify-between gap-ds-3">
        <h3 id="planning-panel-title" className="text-ds-h3">{definition.title}</h3>
        <button type="button" disabled={needsCharacters} className={`ds-button-secondary ${button} disabled:cursor-not-allowed disabled:opacity-50`} aria-haspopup="dialog" onClick={() => setEditing(null)}>
          <FontAwesomeIcon icon={faPlus} className="h-4 w-4" aria-hidden="true" />{definition.add}
        </button>
      </header>
      {isRelationshipMap && entries.length > 0 && (
        <div className="mt-ds-4 flex flex-wrap items-end justify-between gap-ds-3 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 md:px-ds-4">
          <label className="grid w-full min-w-0 gap-ds-1 text-ds-body-sm text-arn-muted sm:max-w-xs">
            ดูความสัมพันธ์ของ
            <select className={input} value={selectedCharacter} onChange={(event) => setFocusCharacter(event.target.value)}>
              <option value="">ตัวละครทั้งหมด</option>
              {characters.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <p className="pb-ds-1 text-ds-body-sm tabular-nums text-arn-muted" role="status">{visibleEntries.length.toLocaleString("th-TH")} ความสัมพันธ์</p>
        </div>
      )}
      {isPlanningBoard(tool) ? <WriterPlanningBoards storyId={storyId} tool={tool} entries={entries} chapters={chapters} onEdit={setEditing} /> : visibleEntries.length ? (
        <ul role="list" className={`mt-ds-4 grid gap-ds-3 ${tool === "world" ? "md:grid-cols-2" : ""}`}>
          {visibleEntries.map((entry) => isRelationshipMap ? (
            <RelationshipCard key={entry.id} entry={entry} from={charactersById.get(entry.values.from)} to={charactersById.get(entry.values.to)}
              focusCharacter={selectedCharacter} onFocusCharacter={setFocusCharacter} onEdit={() => setEditing(entry)} />
          ) : (
            <li key={entry.id} className="min-w-0 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 md:p-ds-4">
              <div className="flex items-start justify-between gap-ds-3">
                <div className="min-w-0 break-words">
                  <h4 className="text-ds-body font-medium">{entry.values.title}</h4>
                  {entry.values.category && <span className="ds-chip mt-ds-2 px-ds-2">{entry.values.category}</span>}
                  {entry.values.status && <span className={`ds-chip mt-ds-2 px-ds-2 ${entry.values.status === "เฉลยแล้ว" ? "text-arn-accent-soft" : ""}`}>{entry.values.status}</span>}
                </div>
                <button type="button" className={`ds-button-secondary shrink-0 ${button}`} aria-haspopup="dialog"
                  aria-label={`แก้ไข ${entry.values.title}`} onClick={() => setEditing(entry)}>แก้ไข</button>
              </div>
              {entry.values.detail && <p className="mt-ds-3 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{entry.values.detail}</p>}
              {tool === "foreshadowing" && <dl className="mt-ds-3 grid gap-ds-3 border-t border-arn-border pt-ds-3 md:grid-cols-2">
                <PlotBeat label="เบาะแสที่ปูไว้" chapter={entry.values.setupChapter} notes={entry.values.setup} chapters={chapters} />
                <PlotBeat label="สิ่งที่จะเฉลย" chapter={entry.values.payoffChapter} notes={entry.values.payoff} chapters={chapters} />
              </dl>}
            </li>
          ))}
        </ul>
      ) : <p className="mt-ds-4 rounded-ds-md border border-dashed border-arn-border-strong bg-arn-surface p-ds-4 text-ds-body-sm text-arn-muted">
        {needsCharacters ? "เพิ่มตัวละครอย่างน้อย 2 คนในคลังตัวละครเพื่อเริ่มเชื่อมความสัมพันธ์" : selectedCharacter ? "ตัวละครนี้ยังไม่มีความสัมพันธ์ในแผนผัง" : definition.empty}
      </p>}
      {editing !== undefined && <PlanningEditor storyId={storyId} tool={tool} entry={editing} characters={characters} onClose={() => setEditing(undefined)} />}
    </section>
  );
}

function RelationshipCard({ entry, from, to, focusCharacter, onFocusCharacter, onEdit }: {
  entry: PlanningEntry; from?: WriterCharacter; to?: WriterCharacter; focusCharacter: string;
  onFocusCharacter: (id: string) => void; onEdit: () => void;
}) {
  return (
    <li className="min-w-0 rounded-ds-md border border-arn-border bg-arn-surface">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1fr)] items-center px-ds-2 py-ds-4 sm:px-ds-4 md:px-ds-5">
        <RelationshipCharacter character={from} endpoint="ตัวละครต้นทาง" focusCharacter={focusCharacter} onFocusCharacter={onFocusCharacter} />
        <div className="relative flex min-w-0 items-center justify-center pl-ds-1 pr-ds-3 sm:px-ds-4">
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-arn-border-strong" />
          <FontAwesomeIcon icon={faChevronRight} className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 bg-arn-surface text-arn-accent" aria-hidden="true" />
          <h4 className="relative z-[1] max-w-full break-words rounded-ds-md border border-arn-border-strong bg-arn-raised px-ds-1 py-ds-1 text-center text-ds-meta font-medium text-arn-accent-soft sm:px-ds-3 sm:py-ds-2 sm:text-ds-body-sm">{entry.values.title}</h4>
        </div>
        <RelationshipCharacter character={to} endpoint="ตัวละครปลายทาง" focusCharacter={focusCharacter} onFocusCharacter={onFocusCharacter} />
      </div>
      <div className="grid gap-ds-3 border-t border-arn-border px-ds-3 py-ds-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center md:px-ds-5">
        {entry.values.detail && <p className="min-w-0 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{entry.values.detail}</p>}
        <button type="button" className={`ds-button-secondary justify-self-end sm:col-start-2 ${button}`} aria-haspopup="dialog"
          aria-label={`แก้ไข ${entry.values.title}`} onClick={onEdit}>แก้ไข</button>
      </div>
    </li>
  );
}

function RelationshipCharacter({ character, endpoint, focusCharacter, onFocusCharacter }: {
  character?: WriterCharacter; endpoint: string; focusCharacter: string; onFocusCharacter: (id: string) => void;
}) {
  if (!character) return <p className="break-words rounded-ds-md border border-arn-border p-ds-2 text-center text-ds-meta text-arn-muted">{endpoint}ไม่พบในคลัง</p>;
  const active = character.id === focusCharacter;
  return (
    <button type="button" aria-label={`${endpoint} ${character.name} กรองความสัมพันธ์`} aria-pressed={active}
      onClick={() => onFocusCharacter(active ? "" : character.id)}
      className={`ds-focus flex min-w-0 flex-col items-center gap-ds-2 rounded-ds-md border bg-arn-raised p-ds-2 text-center transition-colors hover:border-arn-border-strong md:flex-row md:p-ds-3 md:text-left ${active ? "border-arn-accent text-arn-accent-soft" : "border-arn-border"}`}>
      <CharacterPortrait image={character.image} alt="" compact />
      <span className="min-w-0 break-words text-ds-body-sm font-medium md:text-ds-body">
        {character.name}
        {character.role && <span className="mt-ds-1 hidden text-ds-meta font-normal text-arn-muted md:block">{character.role}</span>}
      </span>
    </button>
  );
}

function PlotBeat({ label, chapter, notes, chapters }: { label: string; chapter: string; notes: string; chapters: PlanningChapters }) {
  return (
    <div className="min-w-0 rounded-ds-md bg-arn-raised p-ds-3">
      <dt className="flex flex-wrap items-center justify-between gap-ds-2 text-ds-body-sm font-medium text-arn-accent-soft">
        {label}<PlanningChapter value={chapter} chapters={chapters} />
      </dt>
      <dd className="mt-ds-2 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{notes}</dd>
    </div>
  );
}

function PlanningEditor({ storyId, tool, entry, characters, onClose }: {
  storyId: string; tool: PlanningTool; entry: PlanningEntry | null; characters: WriterCharacter[]; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const definition = planningTools[tool];

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    let values;
    try {
      values = cleanPlanningValues(tool, fields);
    } catch (error) {
      setError(error instanceof Error ? error.message : "กรุณาตรวจสอบข้อมูล");
      return;
    }
    try {
      saveWriterPlanningEntry(storyId, tool, values, entry?.id);
      dialog.current?.close();
    } catch {
      setError("บันทึกรายการไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="planning-editor-title" onClose={onClose}
      className="ds-card fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain border-arn-border-strong p-ds-4 text-arn-text backdrop:bg-black/65 md:p-ds-6">
      <header className="mb-ds-4 flex items-center justify-between gap-ds-3">
        <h2 id="planning-editor-title" className="text-ds-h2">{entry ? `แก้ไข${definition.title}` : definition.add}</h2>
        <button type="button" aria-label="ปิด" className="ds-button-secondary h-11 w-11 shrink-0" onClick={() => dialog.current?.close()}>
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <form className="grid gap-ds-3" onSubmit={save}>
        {definition.fields.map(({ key, label, type, options, optional }, index) => {
          const props = { name: key, id: `planning-field-${key}`, required: !optional, defaultValue: entry?.values[key] ?? "", className: input, autoFocus: index === 0 };
          return (
            <div key={key} className="grid min-w-0 gap-ds-1">
              <label htmlFor={props.id} className="text-ds-body-sm">{label}</label>
              {type === "character" ? <select {...props}>
                <option value="">เลือกตัวละคร</option>
                {characters.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select> : options ? <select {...props}>
                <option value="">เลือก{label}</option>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select> : type === "notes" ? <textarea {...props} rows={3} maxLength={2000} /> : type === "chapter" || type === "order" ? (
                <input {...props} type="number" inputMode="numeric" min={1} step={1} />
              ) : <input {...props} maxLength={150} />}
            </div>
          );
        })}
        {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-ds-2 pt-ds-1">
          {entry && <WriterPlanningDelete label={definition.remove} name={entry.values.title} onDelete={() => {
            deleteWriterPlanningEntry(storyId, tool, entry.id);
            dialog.current?.close();
          }} />}
          <button type="button" className={`ds-button-secondary ${button}`} onClick={() => dialog.current?.close()}>ยกเลิก</button>
          <button type="submit" className={`ds-button-primary ${button}`}>บันทึก</button>
        </div>
      </form>
    </dialog>
  );
}

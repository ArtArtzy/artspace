"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { faArrowRight, faLightbulb, faMagnifyingGlass, faPen, faPlus, faShareNodes, faUsers, faWandMagicSparkles, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { deleteWriterPlanningEntry, saveWriterPlanningEntry, type WriterCharacter } from "@/data/writer-drafts";
import { cleanPlanningValues, isCharacterRelationship, isPlanningBoard, planningTools, type PlanningEntry, type PlanningTool } from "@/data/writer-planning";
import WriterPlanningBoards, { PlanningChapter, type PlanningChapters } from "./WriterPlanningBoards";
import WriterCollapsibleSection from "./WriterCollapsibleSection";
import WriterPlanningDelete from "./WriterPlanningDelete";
import WriterProjectCharacters, { CharacterPortrait } from "./WriterProjectCharacters";

const button = "min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm";
const input = "ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body";
const tools = [
  { id: "characters", title: "คลังตัวละคร", mobileTitle: "ตัวละคร", icon: faUsers },
  { id: "relationships", title: planningTools.relationships.title, mobileTitle: "ความสัมพันธ์", icon: faShareNodes },
  { id: "foreshadowing", title: planningTools.foreshadowing.title, mobileTitle: "ปม–เฉลย", icon: faLightbulb },
] as const;

export default function WriterPlanningTools({ storyId, characters, entries, chapters }: {
  storyId: string; characters: WriterCharacter[]; entries: PlanningEntry[]; chapters: PlanningChapters;
}) {
  const [active, setActive] = useState<(typeof tools)[number]["id"]>("characters");
  const toolPicker = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const relationships = entries.filter((entry) => entry.tool === "relationships");
  const foreshadowing = entries.filter((entry) => entry.tool === "foreshadowing");
  const counts = { characters: characters.length, relationships: relationships.length, foreshadowing: foreshadowing.length };

  function selectTool(id: typeof active) {
    if (id === active) return;
    setActive(id);

    const panelTop = content.current?.getBoundingClientRect().top;
    if (panelTop !== undefined && window.matchMedia("(width < 640px)").matches && panelTop > window.innerHeight - 160) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      toolPicker.current?.scrollIntoView({ block: "start", behavior: reduceMotion ? "instant" : "smooth" });
    }
  }

  return (
    <WriterCollapsibleSection id="project-planning-tools" title="เครื่องมือช่วยเขียน" icon={faWandMagicSparkles}>
      <div ref={toolPicker} role="group" aria-label="เลือกเครื่องมือช่วยเขียน" className="mt-ds-3 grid scroll-mt-24 grid-cols-3 gap-ds-1 sm:mt-ds-4 sm:gap-ds-2">
        {tools.map(({ id, title, mobileTitle, icon }) => (
          <button key={id} type="button" aria-label={title} aria-pressed={active === id} aria-controls="project-planning-content" onClick={() => selectTool(id)}
            className={`ds-focus grid min-h-12 min-w-0 grid-cols-[auto_auto] items-center justify-center gap-x-ds-1 rounded-ds-md border px-ds-1 py-ds-2 text-center text-ds-meta font-medium transition-colors sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-ds-2 sm:px-ds-2 sm:text-left sm:text-ds-body-sm lg:px-ds-3 ${active === id ? "border-arn-accent bg-arn-raised text-arn-accent-soft" : "border-arn-border bg-arn-surface text-arn-muted hover:border-arn-border-strong hover:text-arn-text"}`}>
            <span className="col-start-1 row-start-1 grid h-6 w-6 place-items-center rounded-ds-sm bg-arn-raised sm:h-8 sm:w-8" aria-hidden="true">
              <FontAwesomeIcon icon={icon} className="h-4 w-4" />
            </span>
            <span className="col-span-2 col-start-1 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              <span className="sm:hidden">{mobileTitle}</span><span className="hidden sm:inline">{title}</span>
            </span>
            <span className="ds-chip col-start-2 row-start-1 justify-self-center px-ds-2 tabular-nums sm:col-start-3" aria-hidden="true">{counts[id].toLocaleString("th-TH")}</span>
          </button>
        ))}
      </div>
      <div ref={content} id="project-planning-content" className="mt-ds-3 border-t border-arn-border pt-ds-3 sm:mt-ds-5 sm:pt-ds-4">
        {active === "characters" ? <WriterProjectCharacters storyId={storyId} characters={characters} entries={entries} /> : (
          <PlanningPanel key={active} storyId={storyId} tool={active} characters={characters} chapters={chapters}
            entries={active === "relationships" ? relationships : foreshadowing} />
        )}
      </div>
    </WriterCollapsibleSection>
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
        <button type="button" disabled={needsCharacters} className={`ds-button-primary ${button} disabled:cursor-not-allowed disabled:opacity-50`} aria-haspopup="dialog" onClick={() => setEditing(null)}>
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
                  <h4 className="text-ds-body font-semibold">{entry.values.title}</h4>
                  {entry.values.category && <span className="ds-chip mt-ds-2 px-ds-2">{entry.values.category}</span>}
                  {entry.values.status && <span className={`ds-chip mt-ds-2 px-ds-2 ${entry.values.status === "เฉลยแล้ว" ? "text-arn-accent-soft" : ""}`}>{entry.values.status}</span>}
                </div>
                <button type="button" className={`ds-button-secondary shrink-0 ${button}`} aria-haspopup="dialog"
                  aria-label={`แก้ไข ${entry.values.title}`} onClick={() => setEditing(entry)}><FontAwesomeIcon icon={faPen} className="h-3 w-3" aria-hidden="true" />แก้ไข</button>
              </div>
              {entry.values.detail && <p className="mt-ds-3 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{entry.values.detail}</p>}
              {tool === "foreshadowing" && <dl className="mt-ds-3 grid gap-ds-2 md:grid-cols-2">
                <PlotBeat label="เบาะแสที่ปูไว้" icon={faMagnifyingGlass} chapter={entry.values.setupChapter} notes={entry.values.setup} chapters={chapters} />
                <PlotBeat label="สิ่งที่จะเฉลย" icon={faLightbulb} chapter={entry.values.payoffChapter} notes={entry.values.payoff} chapters={chapters} />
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
    <li className="min-w-0 rounded-ds-md border border-arn-border bg-arn-surface p-ds-3 md:p-ds-4">
      <div className="flex items-center justify-between gap-ds-3">
        <h4 className="min-w-0 break-words text-ds-body font-semibold">{entry.values.title}</h4>
        <button type="button" className={`ds-button-secondary shrink-0 ${button}`} aria-haspopup="dialog"
          aria-label={`แก้ไข ${entry.values.title}`} onClick={onEdit}><FontAwesomeIcon icon={faPen} className="h-3 w-3" aria-hidden="true" />แก้ไข</button>
      </div>
      <div className="mt-ds-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-ds-2 sm:gap-ds-3">
        <RelationshipCharacter character={from} endpoint="ตัวละครต้นทาง" focusCharacter={focusCharacter} onFocusCharacter={onFocusCharacter} />
        <FontAwesomeIcon icon={faArrowRight} className="h-4 w-4 text-arn-accent-soft" aria-hidden="true" />
        <RelationshipCharacter character={to} endpoint="ตัวละครปลายทาง" focusCharacter={focusCharacter} onFocusCharacter={onFocusCharacter} />
      </div>
      {entry.values.detail && <p className="mt-ds-3 whitespace-pre-wrap break-words text-ds-body-sm text-arn-muted">{entry.values.detail}</p>}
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
      className={`ds-focus flex min-w-0 self-stretch flex-col items-center justify-center gap-ds-2 rounded-ds-md border bg-arn-raised p-ds-2 text-center transition-colors hover:border-arn-border-strong sm:flex-row sm:justify-start sm:text-left ${active ? "border-arn-accent text-arn-accent-soft" : "border-arn-border"}`}>
      <CharacterPortrait image={character.image} alt="" compact />
      <span className="min-w-0 break-words text-ds-body-sm font-medium md:text-ds-body">
        {character.name}
        {character.role && <span className="mt-ds-1 hidden text-ds-meta font-normal text-arn-muted md:block">{character.role}</span>}
      </span>
    </button>
  );
}

function PlotBeat({ label, icon, chapter, notes, chapters }: { label: string; icon: typeof faLightbulb; chapter: string; notes: string; chapters: PlanningChapters }) {
  return (
    <div className="min-w-0 rounded-ds-md border border-arn-border bg-arn-raised p-ds-3">
      <dt className="flex flex-wrap items-center justify-between gap-ds-2 text-ds-body-sm font-medium text-arn-accent-soft">
        <span className="inline-flex items-center gap-ds-2"><FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" aria-hidden="true" />{label}</span>
        <PlanningChapter value={chapter} chapters={chapters} />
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

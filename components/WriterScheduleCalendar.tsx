import Link from "next/link";
import { faChevronLeft, faChevronRight, faClock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { parseDay, scheduleBuddhistDate, scheduleMonthDays, scheduleProjects, scheduleStatuses, scheduleWorkspaceToday, shiftScheduleMonth, type Publication } from "@/data/writer-schedule";
import styles from "./WriterSchedule.module.css";

const weekdays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
const projectTitles = new Map<string, string>(scheduleProjects.map(({ id, title }) => [id, title]));

export default function WriterScheduleCalendar({ date, items, onSelect, onOpen, publishedHref }: {
  date: string;
  items: Publication[];
  onSelect: (day: string) => void;
  onOpen: (item: Publication, trigger: HTMLButtonElement) => void;
  publishedHref: (item: Publication) => string;
}) {
  const month = date.slice(0, 7);
  const byDay = new Map<string, Publication[]>();
  for (const item of items) {
    if (!item.date || (item.status !== "scheduled" && item.status !== "published")) continue;
    const entries = byDay.get(item.date) ?? [];
    entries.push(item);
    byDay.set(item.date, entries);
  }
  for (const entries of byDay.values()) entries.sort((a, b) => a.time.localeCompare(b.time) || a.chapter - b.chapter);
  const selected = byDay.get(date) ?? [];

  return (
    <section className={styles.calendar} aria-labelledby="schedule-calendar-month">
      <div className={styles.calendarHeader}>
        <h2 id="schedule-calendar-month" className="text-ds-h3" aria-live="polite">{scheduleBuddhistDate(date, true)}</h2>
        <div className={styles.calendarControls}>
          <button type="button" className="ds-button-secondary" onClick={() => onSelect(scheduleWorkspaceToday)}>วันนี้</button>
          <button type="button" className="ds-button-secondary" aria-label="เดือนก่อนหน้าในภาพรวม" onClick={() => onSelect(shiftScheduleMonth(date, -1))}>
            <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
          </button>
          <button type="button" className="ds-button-secondary" aria-label="เดือนถัดไปในภาพรวม" onClick={() => onSelect(shiftScheduleMonth(date, 1))}>
            <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul className={styles.calendarLegend} aria-label="สถานะในปฏิทิน">
        <li data-status="scheduled">กำหนดเผยแพร่</li>
        <li data-status="published">เผยแพร่แล้ว</li>
      </ul>
      <div className={styles.calendarGrid} role="group" aria-label="วันในปฏิทินเผยแพร่">
        {weekdays.map(day => <span className={styles.weekday} key={day} aria-hidden="true">{day}</span>)}
        {scheduleMonthDays(month + "-01").map(day => {
          const entries = byDay.get(day) ?? [];
          const previews = entries.slice(0, 2).map(item => ({
            id: item.id,
            status: item.status,
            title: projectTitles.get(item.project) ?? "ไม่ระบุชื่อเรื่อง",
            chapter: `ตอนที่ ${item.chapter}`,
          }));
          return (
            <button
              aria-current={day === scheduleWorkspaceToday ? "date" : undefined}
              aria-label={[`${scheduleBuddhistDate(day)} · ${entries.length} ตอน`, ...previews.map(item => `${item.title} ${item.chapter}`)].join(" · ")}
              aria-pressed={day === date}
              className={styles.calendarDay}
              data-other-month={day.slice(0, 7) !== month}
              id={`schedule-calendar-day-${day}`}
              key={day}
              onClick={() => onSelect(day)}
              type="button"
            >
              <time dateTime={day}>{parseDay(day).getUTCDate()}</time>
              {previews.map(item => (
                <span aria-hidden="true" className={styles.calendarPreview} data-status={item.status} key={item.id}>
                  <span className={styles.calendarPreviewText} title={`${item.title} · ${item.chapter}`}>
                    <span className="block truncate">{item.title}</span>
                    <span className="block whitespace-nowrap text-arn-muted">{item.chapter}</span>
                  </span>
                </span>
              ))}
              {entries.length > 2 && <span aria-hidden="true" className={styles.calendarMore}>+{entries.length - 2}</span>}
            </button>
          );
        })}
      </div>
      <div className={styles.calendarAgenda}>
        <h3 className="text-ds-body font-semibold" aria-live="polite">{scheduleBuddhistDate(date)} · {selected.length} ตอน</h3>
        {selected.length ? (
          <ul className={styles.calendarItems}>
            {selected.map(item => {
              const text = (
                <>
                  <span className={styles.calendarTime}><FontAwesomeIcon icon={faClock} aria-hidden="true" /> {item.time} น.</span>
                  <span className="min-w-0">
                    <strong>{projectTitles.get(item.project)}</strong>
                    <span>ตอนที่ {item.chapter} · {item.title}</span>
                  </span>
                  <span className={styles.calendarStatus} data-status={item.status}>{scheduleStatuses[item.status]}</span>
                </>
              );
              return (
                <li key={item.id}>
                  {item.status === "published" ? (
                    <Link href={publishedHref(item)} className={styles.calendarItem}>{text}</Link>
                  ) : (
                    <button type="button" className={styles.calendarItem} onClick={event => onOpen(item, event.currentTarget)}>{text}</button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : <p className="text-ds-body-sm text-arn-muted">ไม่มีรายการเผยแพร่ในวันนี้</p>}
      </div>
    </section>
  );
}

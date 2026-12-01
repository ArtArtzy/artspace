import { withWriterProjectCover } from "@/data/storyCovers";
import { previewWriterStoryDetails, rainCatalogBook, starsFanficTitle, starsPreviewTitle } from "@/data/writer-projects";
import { rainPreviewChapters } from "@/data/writer-rain-chapters";

export type ScheduleStatus = "ready" | "scheduled" | "draft" | "published" | "cancelled";
export type Publication = { id: string; project: string; chapter: number; title: string; date: string; time: string; status: ScheduleStatus; access: "public" | "members"; views: number; comments: number; updatedAt?: string };
export const scheduleToday = "2026-10-04";
export const scheduleStatuses: Record<ScheduleStatus, string> = { ready: "รอตั้งเวลา", scheduled: "กำหนดเผยแพร่", draft: "ร่างอยู่", published: "เผยแพร่แล้ว", cancelled: "ยกเลิก" };
const scheduleProjectSamples = [
  { id: "moon", title: "จันทร์เหนือวังหลวง", cover: "/images/category-books/china-01.webp", tone: "green" },
  { id: "sky", title: "Sky of Tomorrow", cover: "/images/book-sky-tomorrow.webp", tone: "violet" },
  { id: "rain", title: "ภาพถ่ายในสายฝน", cover: "/images/book-photographs-rain.webp", tone: "gold" },
  { id: "fog", title: "เสียงในม่านหมอก", cover: "/images/book-between-lines.webp", tone: "gold" },
  { id: "castle", title: "ปราสาทในห้วงฝัน", cover: "/images/book-parallel-world.webp", tone: "blue" },
  { id: "stars", title: starsPreviewTitle, cover: "/images/book-parallel-world.webp", tone: "blue" },
  { id: "summer", title: "ฤดูที่เราเคยพบกัน", cover: "/images/book-summer-lessons.webp", tone: "gold" },
  { id: "sakura", title: "กลับจากฤดูในสายลม", cover: "/images/category-books/china-03.webp", tone: "green" },
  { id: "lemon", title: "วันสีเลมอน", cover: "/images/book-lemon-days.webp", tone: "gold" },
  { id: "winter", title: "ปลายทางของฤดูหนาว", cover: "/images/book-sky-tomorrow.webp", tone: "violet" },
  { id: "city", title: "เสียงในความว่างเปล่า", cover: "/images/book-city-echoes.webp", tone: "blue" },
] as const;
export const scheduleProjects = scheduleProjectSamples.map((project) => ({
  ...withWriterProjectCover(project),
  title: project.id === "stars" ? starsFanficTitle : project.title,
}));
const rainPublishedCount = Number(rainCatalogBook.episodes);
const rainPublicationDate = previewWriterStoryDetails.get("rain")!.createdAt.slice(0, 10);
const rainPublications: Publication[] = rainPreviewChapters.slice(0, rainPublishedCount).map(({ title }, index) => ({
  id: `rain-published-${index + 1}`, project: "rain", chapter: index + 1, title, date: rainPublicationDate,
  time: "19:00", status: "published", access: "public", views: 0, comments: 0,
}));
const otherDemoProjects = ["moon", "sky", "winter", "fog", "castle"] as const;
export const initialPublications: Publication[] = [
  { id: "p1", project: "moon", chapter: 32, title: "เมื่อดอกเหมยผลิบาน", date: "2026-09-28", time: "20:00", status: "published", access: "public", views: 32400, comments: 48 },
  { id: "p2", project: "sky", chapter: 18, title: "ใต้ฟ้าเดียวกัน", date: "2026-10-01", time: "19:00", status: "published", access: "public", views: 18600, comments: 36 },
  ...rainPublications,
  { id: "p4", project: "castle", chapter: 12, title: "ประตูแห่งห้วงฝัน", date: "2026-10-07", time: "20:00", status: "scheduled", access: "public", views: 0, comments: 0 },
  { id: "p5", project: "moon", chapter: 33, title: "ใต้เงาบุปผา", date: "2026-10-10", time: "20:00", status: "scheduled", access: "public", views: 0, comments: 0 },
  { id: "p6", project: "castle", chapter: 13, title: "คำตอบของดวงดาว", date: "2026-10-13", time: "19:00", status: "draft", access: "public", views: 0, comments: 0 },
  { id: "p7", project: "fog", chapter: 26, title: "เสียงที่รอคอย", date: "2026-10-16", time: "20:00", status: "draft", access: "members", views: 0, comments: 0 },
  { id: "p8", project: "moon", chapter: 34, title: "เส้นทางใหม่", date: "2026-10-22", time: "20:00", status: "draft", access: "public", views: 0, comments: 0 },
  { id: "p9", project: "sky", chapter: 19, title: "ปีกของวันพรุ่งนี้", date: "2026-10-25", time: "19:00", status: "scheduled", access: "public", views: 0, comments: 0 },
  { id: "p10", project: "fog", chapter: 27, title: "คืนที่หมอกจาง", date: "2026-10-28", time: "20:00", status: "draft", access: "members", views: 0, comments: 0 },
  { id: "p11", project: "moon", chapter: 35, title: "คำสัญญาครั้งใหม่", date: "2026-11-01", time: "20:00", status: "draft", access: "public", views: 0, comments: 0 },
];
// Completed chapter fixtures for the publishing workspace. Writing drafts
// remain in initialPublications for the overview editor and are excluded here.
export const scheduleWorkspaceToday = "2026-10-13";
const readyChapters = [
  ["moon", 20, "ความจริงที่ซ่อนอยู่", "2026-10-13", "15:24"],
  ["stars", 13, "เสียงที่ก้องจากปลายฟ้า", "2026-10-12", "21:10"],
  ["summer", 9, "ใต้แสงดาวในวันนั้น", "2026-10-10", "18:05"],
  ["rain", 7, rainPreviewChapters[6].title, "2026-10-10", "14:20"],
  ["sakura", 11, "จุดหมายของการรอคอย", "2026-10-08", "12:11"],
  ["lemon", 6, "รสชาติของการเริ่มใหม่", "2026-10-06", "11:40"],
  ["winter", 4, "แสงสุดท้ายก่อนจากลา", "2026-10-05", "22:35"],
  ["city", 3, "คนที่ยังไม่ลืม", "2026-10-04", "20:18"],
] as const;
export const initialSchedulePublications: Publication[] = [
  ...rainPublications,
  ...readyChapters.map(([project, chapter, title, day, time], index): Publication => ({
    id: `ready-${index}`, project, chapter, title, date: "", time: "",
    status: "ready", access: "public", views: 0, comments: 0, updatedAt: `${day}T${time}`,
  })),
  ...Array.from({ length: 6 }, (_, index): Publication => ({
    id: `scheduled-demo-${index}`, project: otherDemoProjects[index % otherDemoProjects.length],
    chapter: 40 + index, title: ["รอยต่อของเรื่องราว", "ประตูบานใหม่", "จดหมายที่รอคอย"][index % 3],
    date: `2026-10-${22 + index}`, time: "20:00", status: "scheduled",
    access: "public", views: 0, comments: 0, updatedAt: "2026-10-12T14:00",
  })),
  ...Array.from({ length: 18 }, (_, index): Publication => ({
    id: `published-demo-${index}`, project: otherDemoProjects[index % otherDemoProjects.length],
    chapter: index + 1, title: ["จุดเริ่มต้น", "เรื่องราวระหว่างทาง", "คำสัญญา"][index % 3],
    date: `2026-10-${String(index % 12 + 1).padStart(2, "0")}`, time: "19:00",
    status: "published", access: "public", views: 1000 + index * 250,
    comments: index * 2, updatedAt: `2026-10-${String(index % 12 + 1).padStart(2, "0")}T18:00`,
  })),
];

export const writerSchedulePath = "/write/schedule";
export type ScheduleView = {
  tab: "overview" | "published";
  date: string;
  project: string;
  sort: "date" | "title";
  pageSize: number;
  page: number;
};

export function readScheduleView(params: Record<string, string | string[] | undefined>, defaultTab: ScheduleView["tab"] = "overview"): ScheduleView {
  const date = typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date) &&
    params.date >= "0101-01-01" && params.date <= "9998-12-31" ? parseDay(params.date) : undefined;
  const page = typeof params.page === "string" ? Number(params.page) : 1;
  return {
    tab: params.tab === "published" || params.tab === "overview" ? params.tab : defaultTab,
    date: date && Number.isFinite(date.getTime()) && dayKey(date) === params.date ? params.date : scheduleWorkspaceToday,
    project: scheduleProjects.find(project => project.id === params.project)?.id ?? "all",
    sort: params.sort === "title" ? "title" : "date",
    pageSize: params.size === "30" ? 30 : params.size === "50" ? 50 : 10,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function scheduleViewQuery(view: ScheduleView) {
  const params = new URLSearchParams({ tab: view.tab });
  if (view.project !== "all") params.set("project", view.project);
  if (view.tab === "overview") params.set("date", view.date);
  else {
    if (view.sort !== "date") params.set("sort", view.sort);
    if (view.pageSize !== 10) params.set("size", String(view.pageSize));
    if (view.page !== 1) params.set("page", String(view.page));
  }
  return params.toString();
}

export function publishedScheduleHref(id: string, view: ScheduleView) {
  return `${writerSchedulePath}/${encodeURIComponent(id)}?${scheduleViewQuery(view)}`;
}

export function scheduleReturnHref(view: ScheduleView) {
  return `${writerSchedulePath}?${scheduleViewQuery(view)}`;
}

export function scheduleEpisodeHref(episodeHref: string, view: ScheduleView) {
  return `${episodeHref}&${new URLSearchParams({ returnTo: scheduleReturnHref(view) })}`;
}

export function readScheduleReturnHref(returnTo: string | string[] | undefined) {
  const prefix = `${writerSchedulePath}?`;
  if (typeof returnTo !== "string" || !returnTo.startsWith(prefix)) return undefined;

  const params = new URLSearchParams(returnTo.slice(prefix.length));
  return scheduleReturnHref(readScheduleView(Object.fromEntries(params)));
}

export const batchScheduleStepMinutes = 15;

export function planBatchSchedule(episodes: readonly Publication[], items: readonly Publication[], date: string, time: string) {
  // The timestamps represent wall-clock times in the schedule's fixed UTC+7 timezone.
  const start = Date.parse(`${date}T${time}:00Z`);
  const step = batchScheduleStepMinutes * 60_000;
  const occupied = new Map<string, Set<number>>();
  for (const item of items) {
    if (item.status !== "scheduled") continue;
    const slots = occupied.get(item.project) ?? new Set<number>();
    slots.add(Date.parse(`${item.date}T${item.time}:00Z`));
    occupied.set(item.project, slots);
  }

  const nextByProject = new Map<string, number>();
  const plan = [...episodes].sort((a, b) => a.chapter - b.chapter).map(item => {
    const slots = occupied.get(item.project);
    let slot = nextByProject.get(item.project) ?? start;
    while (slots?.has(slot)) slot += step;
    nextByProject.set(item.project, slot + step);

    const when = new Date(slot).toISOString();
    return { ...item, date: when.slice(0, 10), time: when.slice(11, 16), status: "scheduled" as const };
  });

  return plan.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

export function parseDay(value: string) { return new Date(`${value}T12:00:00Z`); }
export function dayKey(value: Date) { return value.toISOString().slice(0, 10); }
export function addDays(value: string, days: number) { const date = parseDay(value); date.setUTCDate(date.getUTCDate() + days); return dayKey(date); }
export function scheduleDate(value: string, monthOnly = false) { return new Intl.DateTimeFormat("th-TH-u-ca-gregory", { ...(monthOnly ? {} : { day: "numeric" as const }), month: monthOnly ? "long" : "short", year: "numeric", timeZone: "UTC" }).format(parseDay(value)); }

const thaiDay = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const thaiMonth = new Intl.DateTimeFormat("th-TH", { month: "long", year: "numeric", timeZone: "UTC" });

export function scheduleBuddhistDate(value: string, monthOnly = false) {
  return (monthOnly ? thaiMonth : thaiDay).format(parseDay(value));
}

export function shiftScheduleMonth(month: string, offset: number) {
  const date = parseDay(month);
  return dayKey(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1)));
}

export function scheduleMonthDays(month: string) {
  const firstWeekday = parseDay(month).getUTCDay();
  const lastDay = parseDay(addDays(shiftScheduleMonth(month, 1), -1)).getUTCDate();
  return Array.from({ length: Math.ceil((firstWeekday + lastDay) / 7) * 7 }, (_, index) => addDays(month, index - firstWeekday));
}

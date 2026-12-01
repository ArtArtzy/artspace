import type { ReadModeId } from "@/components/ReadSubMenu";
import { getCatalogBookMode } from "@/data/novelDetails";
import { skyCatalogBook } from "@/data/writer-projects";

type OpenedStory = { title: string; openedTitle: string; mode: ReadModeId; episode?: number };

export const readingHistoryKey = "arnspace-reading-history";
export const readingHistoryChangedEvent = "arnspace-reading-history-change";
export const readingHistoryLimit = 30;

export function subscribeReadingHistory(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === readingHistoryKey) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(readingHistoryChangedEvent, onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(readingHistoryChangedEvent, onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

function toSampleStory(title: string): OpenedStory {
  return { title, openedTitle: title, mode: getCatalogBookMode({ title }) };
}

const sampleReadingHistory = [
  "แสงระหว่างบรรทัด",
  "Not Just Friends (BTS)",
  "การ์ตูนแฟนตาซี: ผู้พิทักษ์แห่งสวนเมฆ",
  "จดหมายจากห้องปิดตาย",
  "Love in Parallel (Harry Potter)",
  "การ์ตูนยูริ: เรือนกระจกของวันพรุ่งนี้",
  "ภาพถ่ายในสายฝน",
  "การ์ตูนไซไฟ: สถานีปลายทางดาวเคราะห์",
  "พันธนาการทิวลิป",
  "Our Classroom (SEVENTEEN)",
  "บ้านเงียบหลังเที่ยงคืน",
  "การ์ตูนวาย: จังหวะหัวใจใต้แสงดาว",
  "ตลาดฝนฮอโลแกรม",
  "Kissed by the Stars (TWICE)",
  "กุหลาบในเงาไฟ",
  "แฟนฟิควาย: ข้อความหลังไฟเวที (BTS)",
  "การ์ตูนยูริ: แชทจากร้านดอกไม้",
  "รอบสุดท้ายที่ร้านซักผ้า",
  "แฟนฟิคโรแมนติก: ตั๋วเที่ยวเดียว",
  "การ์ตูนอนิเมะ: เจ้าของร้านเวทมนตร์มือใหม่",
  "หมึกเหมยของหมอหลวง",
  "แฟนฟิควาย: หน้าต่างวันฝนตก",
  "การ์ตูนเกมและโลกเสมือน: ก่อนโลกจะถูกรีเซ็ต",
].map(toSampleStory);

const extraSampleTitles: Record<ReadModeId, string[]> = {
  novel: [
    "The Clockwork Garden", "Lemon Days", "The Starless Archive", "ผู้พิทักษ์ประตูหมอก", "มังกรแห่งเกาะลอยฟ้า",
    "จันทร์เหนือวังหลวง", "คดีเงาในคฤหาสน์หมอก", "สวนดอกไม้ของเรา", "น้ำตกคริสตัล", "ชีวิตที่สองของนักปรุงยา",
    "บ้านที่มีหน้าต่างเกินมา", "ภาพเหมือนที่ทิ้งไว้ในเกลือ",
  ],
  fanfic: [
    "The Villain's Side (Harry Potter)",
    "แฟนฟิคยูริ: แสงอาทิตย์ของฉัน (Genshin Impact)",
    "แฟนฟิคสยองขวัญ: คำสาปจากเทปเก่า (The Conjuring)",
    "แฟนฟิคแอ๊กชั่น: นักสืบสายลุย (Marvel)",
    "แฟนฟิควาย: จังหวะหัวใจข้างเวที (BTS)",
    "แฟนฟิคไซไฟ: บันทึกจากยานไร้นาม (Star Wars)",
    "แฟนฟิคคอมเมดี้: ชมรมคนแพ้เกม (SEVENTEEN)",
    "แฟนฟิคลึกลับ: ทางออกที่ไม่มีในแผนที่ (Sherlock Holmes)",
    "แฟนฟิคแฟนตาซี: คัมภีร์ประตูแสง",
    "แฟนฟิคลึกลับ: กุญแจในจดหมายเก่า",
    "แฟนฟิคไซไฟ: แผนที่เนบิวลา",
    "แฟนฟิคคอมเมดี้: คาเฟ่แก้วล้ม",
    "แฟนฟิคสยองขวัญ: โคมไฟในทางเดิน",
    "แฟนฟิคแอ๊กชั่น: ไล่ล่าบนหลังคา",
  ],
  cartoon: [
    "การ์ตูนแฟนตาซี: มังกรเหนือเมฆา", "การ์ตูนไซไฟ: นครโฮโลแกรม", "การ์ตูนคอมเมดี้: ปาร์ตี้พันสายรุ้ง",
    "การ์ตูนลึกลับ: หอนาฬิกาคืนฝน", "การ์ตูนเกิดใหม่: ปราสาทบนฟ้า", "การ์ตูนวาย: ทางกลับบ้านใต้ฝนดาว",
    "การ์ตูนวาย: เจ้าของร้านแผ่นเสียง", "การ์ตูนวาย: จดหมายจากเรือนกระจก",
    "การ์ตูนโรแมนติก: ประภาคารสีส้ม", "การ์ตูนอนิเมะ: รถไฟเที่ยวสุดท้ายสู่ทะเลดาว",
    "การ์ตูนแฟชั่นและไลฟ์สไตล์: สไตลิสต์คนใหม่ในเมืองเก่า",
    "การ์ตูนสยองขวัญ: ม่านแดงโรงละคร",
    "การ์ตูนโรแมนติก: โปสการ์ดจากปลายฟ้า",
  ],
};

export function getSampleReadingHistory(mode?: ReadModeId): OpenedStory[] {
  if (!mode) return sampleReadingHistory;
  return [...sampleReadingHistory.filter((story) => story.mode === mode), ...extraSampleTitles[mode].map(toSampleStory)];
}

function storyKey({ title, mode }: OpenedStory) {
  return `${mode}:${title}`;
}

function isOpenedStory(value: unknown): value is OpenedStory {
  if (!value || typeof value !== "object") return false;
  const { title, openedTitle, mode } = value as Partial<OpenedStory>;
  return typeof title === "string" && title.length <= 160 && title.trim().length > 0
    && typeof openedTitle === "string" && openedTitle.length <= 160 && openedTitle.trim().length > 0
    && (mode === "novel" || mode === "fanfic" || mode === "cartoon");
}

export function readStoredHistory(): OpenedStory[] {
  try {
    const entries: unknown = JSON.parse(window.localStorage.getItem(readingHistoryKey) ?? "[]");
    if (!Array.isArray(entries)) return [];
    const seen = new Set<string>();
    const stories: OpenedStory[] = [];
    for (const entry of entries) {
      if (!isOpenedStory(entry)) continue;
      const catalogMode = entry.title === skyCatalogBook.title ? skyCatalogBook.mode : entry.mode;
      const key = storyKey({ ...entry, mode: catalogMode });
      if (seen.has(key)) continue;
      seen.add(key);
      const episode = entry.episode;
      stories.push({
        title: entry.title,
        openedTitle: entry.openedTitle,
        mode: catalogMode,
        episode: catalogMode === entry.mode && typeof episode === "number" && Number.isSafeInteger(episode) && episode > 0 ? episode : undefined,
      });
      if (stories.length === readingHistoryLimit) break;
    }
    return stories;
  } catch {
    return [];
  }
}

export function readReadingHistory(mode?: ReadModeId): OpenedStory[] {
  const history = readStoredHistory().filter((story) => !mode || story.mode === mode);
  const opened = new Set(history.map(storyKey));
  const samples = getSampleReadingHistory(mode).filter(story => !opened.has(storyKey(story)));
  return [...history, ...samples].slice(0, readingHistoryLimit);
}

export function recordStoryOpen(story: OpenedStory) {
  const { title } = story;
  const entry = { ...story, openedTitle: story.openedTitle.length <= 160 ? story.openedTitle : title };
  if (!isOpenedStory(entry)) return;
  try {
    const history = readStoredHistory();
    const previous = history.find((opened) => storyKey(opened) === storyKey(entry));
    const next = [
      { ...entry, episode: entry.episode ?? previous?.episode },
      ...history.filter((opened) => storyKey(opened) !== storyKey(entry)),
    ].slice(0, readingHistoryLimit);
    window.localStorage.setItem(readingHistoryKey, JSON.stringify(next));
    window.dispatchEvent(new Event(readingHistoryChangedEvent));
  } catch {
    // The story remains readable when browser storage is unavailable.
  }
}

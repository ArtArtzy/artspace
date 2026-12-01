import type { WriterChapterDraft } from "@/data/writer-drafts";

const episodes = [
  {
    title: "จดหมายลงวันที่พรุ่งนี้",
    pages: [
      "เช้าวันนั้น เงาของเกาะที่เคยพาดผ่านหน้าต่างร้านซ่อมเข็มทิศหายไป",
      "นกส่งจดหมายบินฝ่าหมอกเข้ามา ทิ้งซองจดหมายไว้ข้างเข็มทิศของเรน",
      "เรนจำตราประทับของพ่อได้ทันที แต่วันที่บนซองคือวันพรุ่งนี้",
    ],
  },
  {
    title: "ท่าเรือเหนือทะเลหมอก",
    pages: [
      "ลูนาคลี่แผนที่ดาวลงบนท่าเรือ จุดที่เข็มทิศชี้อยู่เลยขอบแผนที่ไปไกล",
      "เสียงระฆังดังขึ้น ทั้งสองวิ่งข้ามสะพานขึ้นเรือก่อนลูกเรือจะชักบันไดกลับ",
      "เรือเพิ่งพ้นท่า เกาะทั้งเกาะก็เริ่มเอียงลงไปในทะเลหมอก",
    ],
  },
  {
    title: "กล่องจดหมายบนสะพาน",
    pages: [
      "เข็มทิศพาเรือมาถึงสะพานหินที่ทอดผ่านหมอก โดยไม่มีเกาะอยู่ใต้สะพาน",
      "ลูนาส่องตะเกียงไปที่กล่องจดหมายกลางสะพาน มีซองหนึ่งจ่าหน้าถึงเรน",
      "ข้างในเป็นแผนที่วาดด้วยลายมือของเรนเอง เขาจำได้ว่าไม่เคยวาดมาก่อน",
    ],
  },
  {
    title: "ประตูของวันพรุ่งนี้",
    pages: [
      "ปลายสะพานคือเมืองที่หายไป แสงจากโคมในตรอกสว่างขึ้นทีละดวง",
      "เข็มทิศสว่างขึ้นตรงประตูเมือง ลูนาเห็นทางกลับบ้านของเธอค่อย ๆ เลือนหาย",
      "เรนลดเข็มทิศลงแล้วเอื้อมมือไปหาลูนา ขณะประตูเมืองกำลังปิด",
    ],
  },
];

const pageDialogue = [
  "เกาะทั้งเกาะ… หายไปไหนกัน?",
  "",
  "ตราประทับของพ่อ… แต่วันที่บนซอง คือวันพรุ่งนี้!",
  "เข็มชี้เลยขอบแผนที่ ไปไกลเลย เรน",
  "เร็วเข้า ลูนา! เรือจะออกแล้ว!",
  "",
  "",
  "เรน… ซองนี้ จ่าหน้าถึงเธอ",
  "นี่ลายมือฉัน… แต่ฉันไม่เคยวาดมัน",
  "",
  "เรน! ทางกลับบ้าน กำลังหายไป!",
  "ประตูกำลังปิด! / จับมือฉันไว้ ลูนา!",
];

export const skyPreviewChapters: WriterChapterDraft[] = episodes.map(({ title, pages }, episodeIndex) => ({
  title,
  content: "",
  writingComplete: true,
  comicPages: pages.map((description, pageIndex) => {
    const dialogue = pageDialogue[episodeIndex * 3 + pageIndex];
    return {
      src: `/images/writer-comics/sky-of-tomorrow/episode-${episodeIndex + 1}-page-${pageIndex + 1}-dialogue.webp`,
      width: 524,
      height: dialogue ? 1144 : 1044,
      alt: dialogue ? `${description} บทพูดในภาพ ${dialogue}` : description,
    };
  }),
}));

export function readSkyComicPage(src: string, caption: string | undefined) {
  const match = /^\/images\/writer-comics\/sky-of-tomorrow\/episode-([1-4])-page-([1-3])(?:-lettered|-dialogue)?\.webp$/.exec(src);
  if (!match) return undefined;

  const episodeIndex = Number(match[1]) - 1;
  const pageIndex = Number(match[2]) - 1;
  const page = skyPreviewChapters[episodeIndex].comicPages?.[pageIndex];
  if (!page) return undefined;

  const previousCaption = episodes[episodeIndex].pages[pageIndex];
  return { ...page, caption: caption === previousCaption ? undefined : caption };
}

import { insightProjects } from "@/data/writer-insights";
import { withWriterProjectCover } from "@/data/storyCovers";
import type { WriterDraft } from "@/data/writer-drafts";

export type WriterProjectStatus = "draft" | "writing" | "published" | "finished" | "paused";
export type WriterProject = { id: string; title: string; penNameId?: string; cover: string; status: WriterProjectStatus; tags: string[]; description: string; chapters: number; published: number; schedule?: { chapter: number; date: string; time: string; queued: number } };
export type WriterPreviewProject = WriterProject & Partial<Pick<WriterDraft, "penName" | "category" | "mode">>;
export const writerProjectStatusLabels: Record<WriterProjectStatus, string> = {
  draft: "ยังไม่มีตอน",
  writing: "กำลังเขียน",
  published: "กำลังเผยแพร่",
  finished: "เขียนจบแล้ว",
  paused: "พักเขียน",
};

export function writerProjectHref(id: string) {
  return `/write/projects/${encodeURIComponent(id)}`;
}
// Design preview data. The first six stories follow the reference composition.
const writerProjectSamples: WriterProject[] = [
  { id: "moon", penNameId: "rain", title: "จันทร์เหนือวังหลวง", cover: "/images/category-books/china-01.webp", status: "writing", tags: ["นิยาย", "ดราม่า", "พีเรียด"], description: "ลมหายใจแห่งมหากวีซ่อนในเงาข้ามเวลา กลับมาพร้อมพรหมลิขิต...", chapters: 32, published: 17, schedule: { chapter: 18, date: "20 ต.ค. 2026", time: "19:00", queued: 2 } },
  { id: "sky", penNameId: "ink", title: "Sky of Tomorrow", cover: "/images/book-sky-tomorrow.webp", status: "draft", tags: ["แฟนฟิค", "โรแมนติก", "แฟนตาซี"], description: "เมื่อสองดวงดาวจากคนละโลกได้พบกัน...", chapters: 0, published: 0 },
  { id: "stars", penNameId: "ink", title: "ความลับของดวงดาว", cover: "/images/book-parallel-world.webp", status: "paused", tags: ["แฟนฟิค"], description: "เรื่องราวที่รอการเริ่มต้น เมื่ออีกท้องฟ้ายังคงเก็บความลับไว้...", chapters: 24, published: 21 },
  { id: "summer", penNameId: "rain", title: "ฤดูที่เราเคยพบกัน", cover: "/images/book-summer-lessons.webp", status: "writing", tags: ["นิยาย", "วัยรุ่น", "ชีวิตประจำวัน"], description: "เรื่องราวของพวกเราที่เกิดขึ้นในฤดูร้อนปีนั้น...", chapters: 16, published: 12, schedule: { chapter: 13, date: "25 ต.ค. 2026", time: "20:00", queued: 1 } },
  { id: "city", penNameId: "ink", title: "รัตติกาลในเมืองหลวง", cover: "/images/book-city-echoes.webp", status: "finished", tags: ["นิยาย", "แอ็กชัน", "ไซไฟ"], description: "เมื่อค่ำคืนไม่เคยหลับใหล และความลับที่ซ่อนอยู่...", chapters: 36, published: 36 },
  { id: "sakura", penNameId: "rain", title: "กลับจากฤดูในสายลม", cover: "/images/category-books/china-03.webp", status: "finished", tags: ["นิยาย", "โรแมนติก", "พีเรียด"], description: "การรอคอยที่ยาวนานในทุกฤดูกาล...", chapters: 12, published: 8, schedule: { chapter: 9, date: "22 ต.ค. 2026", time: "20:00", queued: 2 } },
  { id: "rain", penNameId: "rain", title: "ภาพถ่ายในสายฝน", cover: "/images/book-photographs-rain.webp", status: "writing", tags: ["นิยาย", "โรแมนติก"], description: "ความทรงจำที่ซ่อนอยู่ในภาพถ่ายใบเก่า", chapters: 9, published: 6 },
  { id: "lemon", penNameId: "ink", title: "วันสีเลมอน", cover: "/images/book-lemon-days.webp", status: "writing", tags: ["นิยาย", "วัยรุ่น"], description: "เรื่องราวเล็ก ๆ ของวันธรรมดาที่แสนพิเศษ", chapters: 6, published: 4 },
];

export const previewWriterProjects = writerProjectSamples.map(withWriterProjectCover);

export const previewWriterSynopses: Record<string, string> = {
  moon: "หลินเยว่ นักอนุรักษ์เอกสารโบราณ พบว่าบทกวีในสมุดจากคลังหลวงถูกแก้ไขด้วยลายมือเดียวกับของเธอ คืนที่ลองอ่านบทนั้นจนจบ เธอตื่นขึ้นในเมืองหลวงเมื่อสามร้อยปีก่อน ในร่างหญิงจดฎีกาผู้กำลังจะถูกประหารฐานปลอมพระราชโองการ\n\nคนเดียวที่เชื่อคำให้การของเธอคือเสิ่นอวี้ ตุลาการหนุ่มที่มีชื่ออยู่ในบันทึกว่าเป็นผู้ลงนามในคำสั่งประหาร เมื่อทั้งคู่พบว่าบทกวีซ่อนรายชื่อคนที่จะหายตัวไปจากวัง หลินเยว่ต้องหาทางหยุดคดีให้ทันคืนจันทร์เต็มดวง คืนเดียวกับที่เธออาจได้กลับบ้าน",
  sky: "คืนที่ระฆังดังผิดเวลา เรนพบเส้นทางที่ไม่เคยมีบนแผนที่ของเมือง เส้นทางนั้นนำเขากับลูนาไปยังสะพานเหนือทะเลหมอก และกล่องจดหมายที่เก็บซองหนึ่งไว้ให้เขา ลายมือบนซองเป็นของเรนเอง ส่วนวันที่ระบุคือวันพรุ่งนี้\n\nในเมืองปลายสะพาน เรนอาจได้รู้ว่าใครลบชื่อของเขาจากบันทึกทุกเล่ม แต่จดหมายเตือนไว้ว่าหากความทรงจำกลับคืนมา ลูนาจะเสียทางกลับบ้าน ทั้งสองจึงต้องตกลงกันว่าจะยอมบอกความจริงแก่กันแค่ไหน ก่อนที่เมืองจะปิดประตูลงอีกครั้ง",
  stars: "ไอราเฝ้าสถานีรับสัญญาณบนดวงจันทร์เพียงลำพังมาสามปี คืนหนึ่งเธอได้รับเสียงจากยานสำรวจที่สูญหาย ข้อความระบุพิกัดของโลกอีกใบ พร้อมชื่อของพี่ชายที่เธอเป็นคนลงนามรับรองว่าเสียชีวิตแล้ว\n\nเมื่อศูนย์ควบคุมสั่งปิดเครื่องรับ ไอราขอให้ช่างประจำสถานีช่วยตามต้นทางของสัญญาณ สิ่งที่พบทำให้ทั้งคู่ต้องเลือกระหว่างเปิดเผยภารกิจซึ่งถูกปกปิดมานาน หรือเก็บพิกัดไว้เพื่อให้ผู้รอดชีวิตมีเวลาตัดสินใจด้วยตัวเอง",
  summer: "หลังเรียนจบ มินกลับบ้านริมน้ำเพื่อเก็บของก่อนแม่ขายร้านเช่าวิดีโอ ที่นั่นเธอพบกล่องเทปเปล่าของต้น เพื่อนสมัยมัธยมที่เคยขอให้เธอถ่ายสิ่งที่อยากจำไว้คนละม้วน\n\nต้นกลับมาช่วยปิดร้านในช่วงฤดูร้อนเดียวกัน ทั้งคู่เริ่มตามหาเจ้าของเทปที่ลูกค้าทิ้งไว้ เรื่องของคนในเมืองค่อย ๆ พาพวกเขากลับไปถึงวันที่มินเลือกจากไปโดยไม่บอกลา และถึงคำถามว่าครั้งนี้ยังมีอะไรที่อยากพูดให้ทันหรือเปล่า",
  city: "เมื่อระบบควบคุมไฟฟ้าในเมืองหลวงเริ่มตัดไฟทีละเขต ริน เจ้าหน้าที่กู้ภัย พบว่าจุดดับทุกแห่งตรงกับตำแหน่งผู้สูญหายในคดีที่เธอเคยถูกสั่งให้ยุติ หนึ่งในชื่อบนแผนที่คือน้องชายของเธอ\n\nรินต้องร่วมมือกับวิศวกรที่ออกแบบระบบเพื่อตามหาคนที่ยังติดอยู่ใต้เมือง ยิ่งเข้าใกล้ต้นตอ ทั้งคู่ยิ่งเห็นว่าการเปิดไฟกลับคืนทั้งหมดอาจทำลายหลักฐานที่ครอบครัวผู้สูญหายรอมานาน",
  sakura: "เจียงหลานกลับบ้านเกิดหลังการเดินทางห้าปีเพื่อจัดการไร่ชาของครอบครัว ก่อนพิธีรับมรดก เธอพบสมุดบัญชีที่บันทึกว่าเว่ยเฉิน คู่หมั้นที่เธอเชื่อว่าทอดทิ้งครอบครัว เป็นคนจ่ายหนี้แทนพ่อของเธอมาตลอด\n\nเมื่อเว่ยเฉินกลับมาในฐานะตัวแทนเจ้าหนี้ เจียงหลานขอเวลาหนึ่งฤดูเก็บชาเพื่อตรวจบัญชีให้ครบ การทำงานร่วมกันเผยให้ทั้งคู่เห็นว่าเรื่องที่ต่างคนต่างจำเกี่ยวกับวันที่แยกจากกันมีส่วนที่ไม่เคยได้ฟังจากอีกฝ่าย",
  rain: "แพรรับล้างฟิล์มม้วนสุดท้ายจากร้านถ่ายรูปของพ่อ ก่อนร้านจะปิดถาวร ภาพหนึ่งเผยให้เห็นแม่ของเธอยืนอยู่หน้าโรงหนังที่ถูกทุบทิ้งไปแล้ว ข้างกันมีชายคนหนึ่งที่แพรไม่เคยเห็นในอัลบั้มครอบครัว\n\nเธอขอให้ภพ เจ้าของฟิล์ม ช่วยตามหาสถานที่ในภาพ ระหว่างทางแพรเริ่มเห็นชีวิตของแม่ก่อนมีครอบครัว และต้องตัดสินใจว่าจะเก็บเรื่องที่ค้นพบไว้เป็นความทรงจำของตัวเอง หรือถามพ่อถึงภาพที่เขาจงใจไม่เคยอัดออกมา",
  lemon: "ปิดเทอมนี้ น้ำหวานต้องช่วยคุณยายเปิดร้านน้ำมะนาวหน้าบ้านทุกบ่าย เธอตั้งใจเก็บเงินให้พอซ่อมจักรยาน แต่สมุดจดบัญชีกลับเต็มไปด้วยชื่อคนที่ขอจ่ายวันหลัง โดยเฉพาะนที เพื่อนบ้านที่มักเอาของจากสวนมาแลกเครื่องดื่มหนึ่งแก้ว\n\nเมื่อเทศบาลประกาศว่าจะปรับทางเท้าและย้ายแผงค้าทั้งซอย เด็กทั้งสองจึงชวนคนในละแวกมาช่วยหาที่ใหม่ ระหว่างจัดร้าน น้ำหวานค่อย ๆ เข้าใจว่าคุณยายเปิดร้านทุกวันเพื่ออะไร และทำไมบางชื่อในสมุดจึงไม่เคยถูกทวงเงิน",
};

const sampleStorySettings: Record<string, Pick<WriterDraft, "category" | "secondaryCategories" | "bookRating">> = {
  moon: { category: "จีนโบราณ", secondaryCategories: ["ดราม่า", "โรแมนติก"], bookRating: "PG-13" },
  sky: { category: "แฟนตาซี", secondaryCategories: ["ผจญภัย", "โรแมนติก"], bookRating: "PG-13" },
  stars: { category: "ไซไฟ", secondaryCategories: ["ลึกลับ / สืบสวน"], bookRating: "PG-13" },
  summer: { category: "โรแมนติก", secondaryCategories: ["ชีวิตประจำวัน"], bookRating: "PG" },
  city: { category: "ไซไฟ", secondaryCategories: ["ลึกลับ / สืบสวน"], bookRating: "PG-15" },
  sakura: { category: "โรแมนติก", secondaryCategories: ["ย้อนยุค / พีเรียด"], bookRating: "PG" },
  rain: { category: "โรแมนติก", secondaryCategories: ["ดราม่า"], bookRating: "PG" },
  lemon: { category: "โรแมนติก", secondaryCategories: ["ชีวิตประจำวัน"], bookRating: "PG" },
};

// These cover files were matched to the original ImageGen outputs.
const generatedPreviewCovers = new Set([
  "/images/book-sky-tomorrow.webp",
  "/images/book-photographs-rain.webp",
  "/images/category-books/china-01.webp",
  "/images/category-books/china-03.webp",
  "/images/story-covers/original-cover-746.webp",
  "/images/story-covers/original-cover-747.webp",
  "/images/story-covers/original-cover-748.webp",
  "/images/story-covers/original-cover-749.webp",
]);

export const previewWriterStoryDetails = new Map<string, WriterDraft>(previewWriterProjects.map((project) => [project.id, {
  id: project.id,
  penNameId: project.penNameId,
  title: project.title,
  cover: project.cover,
  coverIsAi: generatedPreviewCovers.has(project.cover) ? true : undefined,
  description: project.description,
  mode: project.tags[0] === "แฟนฟิค" ? "fanfic" : "novel",
  format: project.id === "lemon" ? "chat" : "prose",
  tags: project.tags.slice(1),
  createdAt: "2026-10-04T00:00:00.000Z",
  ...sampleStorySettings[project.id],
}]));

// Sample story views and reads for the profile preview.
const previewProjectMetrics: Partial<Record<string, { views: number; reads?: number; likes?: number }>> = {
  moon: { views: 487536 },
  stars: { views: 38724, reads: 30953, likes: 1268 },
  summer: { views: 68231, reads: 54867, likes: 2134 },
  city: { views: 94182, reads: 78614, likes: 3526 },
  sakura: { views: 25746, reads: 19812, likes: 786 },
  rain: { views: 11384, reads: 8239, likes: 342 },
  lemon: { views: 8246, reads: 5963, likes: 237 },
};

export function getWriterProjectMetrics({ id, status }: Pick<WriterProject, "id" | "status">) {
  if (status === "draft") return { views: 0, reads: 0, likes: 0 };
  const preview = previewProjectMetrics[id];
  const insights = insightProjects.find((project) => project.id === id);
  return {
    views: preview?.views,
    reads: preview?.reads ?? insights?.total,
    likes: preview?.likes ?? insights?.likes,
  };
}

export const bookRatings = [
  { id: "G", label: "อ่านได้ทุกวัย", description: "เนื้อหาเหมาะกับผู้อ่านทุกวัย เช่น มิตรภาพ ครอบครัว หรือการผจญภัยเบา ๆ" },
  { id: "PG", label: "เด็กควรได้รับคำแนะนำ", description: "อาจมีฉากชวนตกใจ ภาษาไม่สุภาพเล็กน้อย หรือความขัดแย้งที่ผู้ปกครองช่วยอธิบายได้" },
  { id: "PG-13", label: "แนะนำสำหรับอายุ 13 ปีขึ้นไป", description: "อาจมีฉากตึงเครียด ความรุนแรงแบบไม่ลงรายละเอียด หรือประเด็นความสัมพันธ์ที่ซับซ้อนขึ้น" },
  { id: "PG-15", label: "แนะนำสำหรับอายุ 15 ปีขึ้นไป", description: "เนื้อหาเข้มขึ้น เช่น ภาษาแรง ฉากสะเทือนใจ หรือประเด็นผู้ใหญ่ที่กล่าวถึงโดยไม่บรรยายโจ่งแจ้ง" },
  { id: "NC-17", label: "สำหรับอายุ 18 ปีขึ้นไป", description: "เนื้อหาสำหรับผู้ใหญ่ เช่น ฉากทางเพศที่บรรยายชัดเจน หรือความรุนแรงที่ลงรายละเอียดมาก" },
] as const;

export type BookRating = (typeof bookRatings)[number]["id"];

export function readBookRating(value: unknown): BookRating | undefined {
  return bookRatings.find(({ id }) => id === value)?.id;
}

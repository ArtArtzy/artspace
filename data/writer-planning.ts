export type PlanningTool = "world" | "relationships" | "timeline" | "foreshadowing" | "scenes" | "continuity";
export type PlanningEntry = { id: string; tool: PlanningTool; values: Record<string, string> };
type PlanningField = { key: string; label: string; type?: "notes" | "chapter" | "order" | "character"; options?: readonly string[]; optional?: boolean };

export function isPlanningBoard(tool: PlanningTool) {
  return tool === "timeline" || tool === "scenes" || tool === "continuity";
}

export function compareSceneOrder(a: PlanningEntry, b: PlanningEntry) {
  return Number(a.values.chapter) - Number(b.values.chapter) || Number(a.values.order) - Number(b.values.order);
}

export function isCharacterRelationship(entry: PlanningEntry, characterId: string) {
  return entry.tool === "relationships" && (entry.values.from === characterId || entry.values.to === characterId);
}

export const planningTools: Record<PlanningTool, { title: string; add: string; remove: string; empty: string; fields: readonly PlanningField[] }> = {
  world: {
    title: "โลกของเรื่อง", add: "เพิ่มข้อมูลโลก", remove: "ลบข้อมูลโลก", empty: "บันทึกสถานที่ กลุ่มคน หรือกติกาที่มีผลต่อเรื่อง",
    fields: [
      { key: "title", label: "ชื่อรายการ" },
      { key: "category", label: "ประเภท", options: ["สถานที่", "กลุ่มคน", "กฎของโลก", "ประวัติศาสตร์", "วัตถุสำคัญ"] },
      { key: "detail", label: "รายละเอียดและผลต่อเรื่อง", type: "notes" },
    ],
  },
  relationships: {
    title: "แผนผังความสัมพันธ์", add: "เพิ่มความสัมพันธ์", remove: "ลบความสัมพันธ์", empty: "เชื่อมตัวละครจากคลังเข้าด้วยกัน แล้วบันทึกสิ่งที่ทั้งคู่ต้องการหรือปิดบัง",
    fields: [
      { key: "from", label: "ตัวละครต้นทาง", type: "character" },
      { key: "to", label: "ตัวละครปลายทาง", type: "character" },
      { key: "title", label: "ความสัมพันธ์" },
      { key: "detail", label: "ความขัดแย้งหรือจุดเปลี่ยน", type: "notes", optional: true },
    ],
  },
  timeline: {
    title: "ไทม์ไลน์เหตุการณ์", add: "เพิ่มเหตุการณ์", remove: "ลบเหตุการณ์", empty: "เพิ่มเหตุการณ์ตามเวลาที่เกิดในเรื่อง แล้วระบุตอนที่คนอ่านรู้",
    fields: [
      { key: "title", label: "เหตุการณ์" },
      { key: "order", label: "ลำดับตามเวลาในเรื่อง", type: "order" },
      { key: "when", label: "เวลาที่เกิดในเรื่อง" },
      { key: "chapter", label: "ตอนที่คนอ่านรู้", type: "chapter", optional: true },
      { key: "detail", label: "เหตุการณ์และผลที่ตามมา", type: "notes" },
      { key: "knowledge", label: "ใครรู้อะไรในตอนนั้น", type: "notes", optional: true },
    ],
  },
  foreshadowing: {
    title: "วางปม–เฉลย", add: "เพิ่มปม", remove: "ลบปม", empty: "จับคู่เบาะแสที่คนอ่านเห็นกับสิ่งที่จะเฉลยในภายหลัง",
    fields: [
      { key: "title", label: "ชื่อปม" },
      { key: "setup", label: "เบาะแสที่ปูไว้", type: "notes" },
      { key: "setupChapter", label: "ตอนที่ปูปม", type: "chapter", optional: true },
      { key: "payoff", label: "สิ่งที่จะเฉลย", type: "notes" },
      { key: "payoffChapter", label: "ตอนที่เฉลย", type: "chapter", optional: true },
      { key: "status", label: "สถานะ", options: ["วางแผน", "ปูปมแล้ว", "เฉลยแล้ว"] },
    ],
  },
  scenes: {
    title: "กระดานวางฉาก", add: "เพิ่มฉาก", remove: "ลบฉาก", empty: "แบ่งตอนเป็นฉาก แล้วระบุเป้าหมายและสิ่งที่เปลี่ยนไปเมื่อจบฉาก",
    fields: [
      { key: "title", label: "ชื่อฉาก" },
      { key: "chapter", label: "ตอนที่", type: "chapter" },
      { key: "order", label: "ลำดับฉากในตอน", type: "order" },
      { key: "pov", label: "ตัวละครมุมมอง", optional: true },
      { key: "location", label: "สถานที่", optional: true },
      { key: "goal", label: "เป้าหมายของฉาก", type: "notes" },
      { key: "turn", label: "สิ่งที่เปลี่ยนเมื่อจบฉาก", type: "notes" },
    ],
  },
  continuity: {
    title: "เช็กลิสต์ความต่อเนื่อง", add: "เพิ่มจุดตรวจ", remove: "ลบจุดตรวจ", empty: "จดวันเวลา สิ่งของ หรือข้อมูลที่ตัวละครรู้ เพื่อกลับมาตรวจในตอนที่เกี่ยวข้อง",
    fields: [
      { key: "title", label: "จุดที่ต้องตรวจ" },
      { key: "category", label: "ประเภท", options: ["วันเวลา", "ข้อมูลที่ตัวละครรู้", "ตำแหน่งสิ่งของ", "กฎของโลก", "รายละเอียดอื่น"] },
      { key: "chapter", label: "ตอนที่ต้องตรวจ", type: "chapter", optional: true },
      { key: "status", label: "สถานะ", options: ["รอตรวจ", "ตรวจแล้ว"] },
      { key: "detail", label: "สิ่งที่ต้องเทียบหรือตรวจสอบ", type: "notes" },
    ],
  },
};

export function isPlanningTool(value: unknown): value is PlanningTool {
  return typeof value === "string" && Object.hasOwn(planningTools, value);
}

export function cleanPlanningValues(tool: PlanningTool, values: Record<string, unknown>) {
  const cleaned: Record<string, string> = {};
  for (const field of planningTools[tool].fields) {
    const raw = values[field.key];
    let value = typeof raw === "string" ? raw.trim() : "";
    if (!value && !field.optional) throw new Error(`กรุณาระบุ${field.label}`);
    if (value.length > (field.type === "notes" ? 2000 : 150)) throw new Error(`${field.label}ยาวเกินกำหนด`);
    if (field.options && !field.options.includes(value)) throw new Error(`กรุณาเลือก${field.label}`);
    if (value && (field.type === "chapter" || field.type === "order")) {
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) {
        throw new Error(`${field.label}ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป`);
      }
      value = String(Number(value));
    }
    cleaned[field.key] = value;
  }
  if (tool === "relationships" && cleaned.from === cleaned.to) throw new Error("เลือกตัวละครคนละคนเพื่อสร้างความสัมพันธ์");
  if (tool === "foreshadowing" && cleaned.setupChapter && cleaned.payoffChapter && Number(cleaned.payoffChapter) < Number(cleaned.setupChapter)) {
    throw new Error("ตอนที่เฉลยต้องอยู่ในตอนเดียวกับตอนที่ปูปมหรือหลังจากนั้น");
  }
  return cleaned;
}

export function readPlanningEntries(value: unknown): PlanningEntry[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const { id, tool, values } = item as Partial<PlanningEntry>;
    if (typeof id !== "string" || !id || !isPlanningTool(tool) || !values || typeof values !== "object") return [];
    try {
      return [{ id, tool, values: cleanPlanningValues(tool, values) }];
    } catch {
      return [];
    }
  });
}

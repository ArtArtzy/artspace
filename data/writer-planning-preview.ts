import type { WriterCharacter } from "./writer-drafts";
import type { PlanningEntry } from "./writer-planning";

const moonPlanningCharacters = [
  { id: "sample-lin-yue", name: "หลินเยว่", image: "/images/writer-characters/sample-lin-yue.webp", role: "นักอนุรักษ์เอกสารจากอนาคต", goal: "ล้างข้อหาปลอมพระราชโองการและหาทางกลับบ้าน", background: "อ่านรอยหมึกที่ถูกแก้ไขได้ แต่ต้องซ่อนความรู้เรื่องอนาคต เพราะชื่อของเธออยู่ในรายชื่อคนที่จะหายตัวไป" },
  { id: "sample-shen-yu", name: "เสิ่นอวี้", image: "/images/writer-characters/sample-shen-yu.webp", role: "ตุลาการผู้ลงนามในคำสั่งประหาร", goal: "พิสูจน์ว่าคำสั่งประหารถูกสับเปลี่ยนก่อนพิธีคืนจันทร์เต็มดวง", background: "ยอมช่วยหลินเยว่อย่างลับ ๆ ทั้งที่ลายเซ็นของเขาเองเป็นหลักฐานสำคัญในคดี" },
  { id: "sample-gu-ming", name: "กู้หมิง", image: "/images/writer-characters/sample-gu-ming.webp", role: "หัวหน้าหอจดหมายเหตุหลวง", goal: "ปกป้องเสมียนในสังกัดจากการกวาดล้าง", background: "เก็บทะเบียนตัวจริงไว้หลังชั้นหนังสือ และจงใจให้คนทั้งวังเชื่อว่าตนอยู่ฝ่ายผู้สั่งประหาร" },
];

const moonPlanningEntries: PlanningEntry[] = [
  { id: "sample-archive", tool: "world", values: { title: "หอจดหมายเหตุหลวง", category: "สถานที่", detail: "ระฆังยามสามเป็นสัญญาณเปลี่ยนเวร มีเวลาเจ็ดนาทีก่อนผู้เฝ้าคนใหม่มาถึง หลินเยว่ใช้ช่องว่างนี้ค้นทะเบียนคืนที่พระราชโองการถูกเปลี่ยน แต่ห้ามนำเล่มจริงออกเพราะตราปิดตู้จะขาด" } },
  { id: "sample-moon-rule", tool: "world", values: { title: "บทกวีคืนจันทร์เต็มดวง", category: "กฎของโลก", detail: "หมึกในบทกวีจะเรียงเป็นรายชื่อเมื่อได้รับแสงจันทร์พร้อมกันทั้งสองหน้า เมื่อฟ้าสางรายชื่อจะหายไป หลินเยว่จึงต้องคัดทุกชื่อให้ทันก่อนปิดหอ" } },
  { id: "sample-alliance", tool: "relationships", values: { from: "sample-lin-yue", to: "sample-shen-yu", title: "พันธมิตรจำเป็น", detail: "เขาเปิดทางให้เธอเข้าหอจดหมายเหตุ ส่วนเธอตรวจลายหมึกให้เขา ความไว้ใจสั่นคลอนเมื่อพบว่าลายเซ็นของเขาอนุญาตให้ย้ายอาเถา และใบแนบพาพยานไปผิดทาง" } },
  { id: "sample-secret", tool: "relationships", values: { from: "sample-gu-ming", to: "sample-lin-yue", title: "ผู้ขัดขวางที่คอยปกป้อง", detail: "กู้หมิงห้ามหลินเยว่เข้าหออย่างเปิดเผย แต่แอบทิ้งกุญแจตู้ทะเบียนไว้ให้ เธอเข้าใจเจตนาของเขาเมื่อพบชื่อเสมียนในบัญชีคนที่จะหายตัวไป" } },
  { id: "sample-ink", tool: "foreshadowing", values: { title: "หมึกสีน้ำเงินที่ขอบตรา", setup: "หลินเยว่เห็นคราบหมึกสีน้ำเงินตรงขอบตราประทับ กู้หมิงบอกว่าเป็นรอยเปื้อนจากการซ่อมเอกสาร", setupChapter: "3", payoff: "ทะเบียนเวรยืนยันว่ามีการย้ายตราไปประทับฉบับสับเปลี่ยน หมึกสีน้ำเงินเชื่อมเอกสารทั้งสองฉบับเข้ากับคืนเดียวกัน", payoffChapter: "16", status: "เฉลยแล้ว" } },
  { id: "sample-names", tool: "foreshadowing", values: { title: "บรรทัดว่างในบทกวี", setup: "บทกวีเว้นบรรทัดสุดท้ายไว้ แม้จังหวะกลอนยังขาดหนึ่งวรรค", setupChapter: "8", payoff: "คืนจันทร์เต็มดวง บรรทัดสุดท้ายเผยชื่อหลินเยว่ เธอต้องเลือกระหว่างกลับบ้านกับอยู่ต่อเพื่อเตือนคนในบัญชี", payoffChapter: "21", status: "ปูปมแล้ว" } },
  { id: "moon-timeline-stamp", tool: "timeline", values: { order: "10", when: "ก่อนมีคำสั่งย้ายข้าว · คืนปล่อยเวรเก่าก่อนกำหนด", title: "ดวงตราถูกยืมไปใช้กับเอกสารสองแผ่น", chapter: "16", detail: "ใบส่งข้าวฉบับแก้กับใบย้ายพยานถูกประทับด้วยตราจริงในช่วงที่เวรว่าง คราบครามจากผ้าห่อทิ้งรอยต่อกันบนกระดาษทั้งสองแผ่น", knowledge: "คนเบิกตราทราบตั้งแต่คืนนั้น หลินเยว่เห็นคราบครั้งแรกในตอน 3 และพิสูจน์ช่วงเวลาได้ในตอน 16" } },
  { id: "moon-timeline-cell", tool: "timeline", values: { order: "20", when: "เช้ามืดขึ้นเก้าค่ำ", title: "หลินเยว่ตื่นในคุก แล้วเสิ่นอวี้ขอพักการประหาร", chapter: "2", detail: "เสิ่นอวี้รับตัวเธอเป็นพยานคดีเอกสาร เปิดเวลาให้หาต้นฉบับก่อนพิธีคืนเพ็ญ", knowledge: "หลินเยว่รู้ว่าตนมาจากอนาคต เสิ่นอวี้รู้เพียงว่าข้อความบนคำสั่งเปลี่ยนไปหลังตนลงชื่อ" } },
  { id: "moon-timeline-shift", tool: "timeline", values: { order: "30", when: "หลังเบิกดูใบเบิกข้าว · ยามสาม", title: "พบช่องว่างเจ็ดนาทีระหว่างเปลี่ยนเวร", chapter: "4", detail: "หลินเยว่จับเวลาจากถ้วยน้ำรั่วบนระเบียงโรงครัว และเห็นว่าเวรใหม่ต้องแวะลงชื่อก่อนเข้าหอ", knowledge: "หลินเยว่กับเสิ่นอวี้รู้ช่องว่างนี้ ยามมีสิทธิกลับก่อนเวลาได้ตามที่เกิดในตอน 5" } },
  { id: "moon-timeline-key", tool: "timeline", values: { order: "40", when: "หลังเสี่ยวถงให้เบาะแส", title: "กู้หมิงส่งกุญแจสำรองใต้กระดาษซับหมึก", chapter: "7", detail: "กู้หมิงตักเตือนหลินเยว่ต่อหน้าคนอื่นเพื่อรักษาท่าที แล้วทิ้งกุญแจฟันบิ่นให้เธอพบเอง", knowledge: "หลินเยว่และเสิ่นอวี้รู้ว่ากู้หมิงตั้งใจส่งกุญแจ แต่ยังไม่รู้ว่าใครเก็บสมุดคู่ฉบับ" } },
  { id: "moon-timeline-verse", tool: "timeline", values: { order: "50", when: "คืนเดือนเกือบเต็มดวง", title: "ทดสอบเงาหมึกในสมุดบทกวี", chapter: "8", detail: "ปิดหน้าซ้ายแล้วเงาหน้าขวาหาย ทั้งสองทดลองซ้ำจนรู้ว่าแสงจันทร์ต้องตกบนหน้าคู่พร้อมกัน", knowledge: "ทั้งสองรู้เงื่อนไขการเปิดสมุด แต่ยังไม่เห็นชื่อหรือวรรคสุดท้าย" } },
  { id: "moon-timeline-ledger", tool: "timeline", values: { order: "60", when: "เช้าขึ้นสิบสี่ค่ำ", title: "เปิดตู้ทะเบียนต่อหน้าพยาน", chapter: "15", detail: "หมายตรวจจากสภาทำให้กู้หมิงเปิดตราผนึกได้อย่างถูกต้อง สมุดคู่ฉบับระบุเวลาเบิกและคืนตรา", knowledge: "พยานเห็นข้อมูลชุดเดียวกัน และแต่ละคนลงคำให้การแยกฉบับ" } },
  { id: "moon-timeline-stay", tool: "timeline", values: { order: "70", when: "เช้าขึ้นสิบห้าค่ำ", title: "สภาพักคำสั่งประหาร", chapter: "17", detail: "หลินเยว่รอดจากกำหนดเดิม แต่การไต่สวนสวี่จงยังเดินต่อ และอาเถายังไม่กลับบ้าน", knowledge: "ทุกฝ่ายทราบประกาศ ผู้ตรวจยังเป็นคนถือหลักฐานที่ผนึกไว้" } },
  { id: "moon-timeline-moonrise", tool: "timeline", values: { order: "80", when: "คืนขึ้นสิบห้าค่ำ · จันทร์พ้นกำแพง", title: "หมึกเริ่มขยับตรงวรรคที่หายไป", chapter: "17", detail: "หลินเยว่กางสมุดหน้าคู่และเตรียมกระดาษคัดชื่อ เสิ่นอวี้ยืนเฝ้าประตูเมื่อแสงแตะมุมกระดาษ", knowledge: "จบตอนด้วยการเคลื่อนของหมึก ยังไม่มีตัวละครอ่านชื่อในวรรคสุดท้ายได้" } },
  { id: "moon-scene-1-a", tool: "scenes", values: { chapter: "1", order: "1", title: "ตรวจลายมือที่ทับบนบทกวี", pov: "หลินเยว่", location: "ห้องอนุรักษ์เอกสาร", goal: "แยกรอยแก้หมึกออกจากข้อความดั้งเดิม", turn: "รอยแก้กลายเป็นลายมือของเธอเอง ทั้งที่สมุดเก่ากว่าสามร้อยปี" } },
  { id: "moon-scene-1-b", tool: "scenes", values: { chapter: "1", order: "2", title: "แสงจันทร์และประตูคุก", pov: "หลินเยว่", location: "ห้องอนุรักษ์ → คุกหลวง", goal: "อ่านท่อนที่ขาดให้จบและยึดสมุดไม่ให้ขยับ", turn: "เธอตื่นในคุกในร่างเสมียนที่กำลังจะถูกประหาร" } },
  { id: "moon-scene-3-a", tool: "scenes", values: { chapter: "3", order: "1", title: "ขอดูใบเบิกข้าวต่อหน้ากู้หมิง", pov: "หลินเยว่", location: "หอจดหมายเหตุหลวง", goal: "หาความผิดปกติที่ยังใช้เป็นคำให้การได้", turn: "พบคราบน้ำเงินตรงฟันบิ่นของตรา แต่กู้หมิงอ้างว่าเป็นรอยจากโต๊ะซ่อม" } },
  { id: "moon-scene-3-b", tool: "scenes", values: { chapter: "3", order: "2", title: "เทียบคำอ้างกับโต๊ะซ่อม", pov: "หลินเยว่", location: "ห้องซ่อมและหน้าหอ", goal: "ตรวจว่าคราบเกิดจากการซ่อมจริงหรือไม่", turn: "ไม่มีหมึกครามในห้องซ่อม ทั้งคู่เริ่มสงสัยว่ากู้หมิงตั้งใจให้กลับมาสืบ" } },
  { id: "moon-scene-8-a", tool: "scenes", values: { chapter: "8", order: "1", title: "พบสมุดเดิมบนกล่องรับคืน", pov: "หลินเยว่", location: "ห้องคัดเอกสาร", goal: "ระบุว่านี่คือเล่มที่พบในอนาคตหรือไม่", turn: "รอยแก้ตรงกัน แต่เสิ่นอวี้อ่านออกว่าบทกวีตั้งใจเว้นวรรคท้าย" } },
  { id: "moon-scene-8-b", tool: "scenes", values: { chapter: "8", order: "2", title: "บังแสงหน้าซ้าย", pov: "หลินเยว่", location: "โต๊ะริมหน้าต่าง", goal: "แยกผลของแสงจันทร์ออกจากเงาตะเกียง", turn: "รู้กติกาหน้าคู่และเตรียมกระดาษคัดชื่อก่อนคืนเพ็ญ" } },
  { id: "moon-scene-10-a", tool: "scenes", values: { chapter: "10", order: "1", title: "ใช้หมายตรวจค้นตู้ส่งเรื่อง", pov: "หลินเยว่", location: "ชั้นทะเบียน", goal: "ตามรอยคำสั่งย้ายพยาน", turn: "ลายเซ็นเสิ่นอวี้อยู่บนเอกสารจริง ความไว้ใจเสียหาย" } },
  { id: "moon-scene-10-b", tool: "scenes", values: { chapter: "10", order: "2", title: "จดคำให้การของคนที่ลงชื่อ", pov: "หลินเยว่", location: "ชั้นทะเบียน", goal: "แยกสิ่งที่เสิ่นอวี้ทำออกจากสิ่งที่เขาเพียงอนุมาน", turn: "เขายอมรับว่าไม่ตรวจใบแนบ และเธอขอให้ลงคำให้การเป็นหลักฐาน" } },
  { id: "moon-scene-16-a", tool: "scenes", values: { chapter: "16", order: "1", title: "วางเอกสารคู่ใต้โคมต่ำ", pov: "หลินเยว่", location: "โต๊ะตรวจหลักฐาน", goal: "ทำให้ผู้ตรวจเห็นคราบโดยเทียบเอกสารพร้อมกัน", turn: "ป้ายผ้าห่อกับทะเบียนเวรยืนยันว่ารอยครามมาจากการใช้ตราในคืนเดียวกัน" } },
  { id: "moon-scene-16-b", tool: "scenes", values: { chapter: "16", order: "2", title: "ผู้ตรวจรับคำให้การและผนึกเอกสาร", pov: "หลินเยว่", location: "โต๊ะตรวจหลักฐาน", goal: "ให้หลักฐานพ้นจากการควบคุมของกรมพิธีการ", turn: "เสิ่นอวี้ถูกกันออกจากโต๊ะในฐานะผู้มีส่วน ผู้ตรวจผนึกหลักฐานไว้เอง" } },
  { id: "moon-scene-17-a", tool: "scenes", values: { chapter: "17", order: "1", title: "ประกาศพักคำสั่งประหาร", pov: "หลินเยว่", location: "หน้าหอประชุม", goal: "รอฟังว่าสภารับหลักฐานครบพอจะหยุดกำหนดเดิมหรือไม่", turn: "หลินเยว่รอด แต่สวี่จงยังเป็นอิสระและอาเถายังหายตัวไป" } },
  { id: "moon-scene-17-b", tool: "scenes", values: { chapter: "17", order: "2", title: "กางสมุดรับแสงจันทร์", pov: "หลินเยว่", location: "หอจดหมายเหตุหลวง", goal: "คัดรายชื่อให้ทันก่อนแสงจันทร์หาย", turn: "หมึกเริ่มเรียงขึ้นตรงวรรคสุดท้าย จบฉากก่อนอ่านชื่อได้" } },
  { id: "moon-check-ink", tool: "continuity", values: { title: "คราบน้ำเงินต้องอยู่ตรงฟันบิ่นเดียวกัน", category: "ตำแหน่งสิ่งของ", chapter: "16", status: "ตรวจแล้ว", detail: "เทียบตอน 3, 12 และ 16 ให้รอยครามเริ่มที่ขอบตราล่างและจางลงบนเอกสารแผ่นถัดไป" } },
  { id: "moon-check-verdict", tool: "continuity", values: { title: "คำสั่งประหารพักไว้ ส่วนคดีสวี่จงยังเปิดอยู่", category: "ข้อมูลที่ตัวละครรู้", chapter: "17", status: "ตรวจแล้ว", detail: "เทียบคำให้การตอน 16 กับประกาศตอน 17 ให้ชัดว่าสภาหยุดการประหารและเปิดไต่สวนต่อ" } },
  { id: "moon-check-key", tool: "continuity", values: { title: "กุญแจสำรองอยู่กับใคร", category: "ตำแหน่งสิ่งของ", chapter: "17", status: "ตรวจแล้ว", detail: "ตอน 7 กู้หมิงส่งให้หลินเยว่ ตอน 15 เสิ่นอวี้รับไปลงรายการของกลาง ตอน 17 เขาคืนให้เธอ" } },
  { id: "moon-check-shift", tool: "continuity", values: { title: "เจ็ดนาทีเป็นเวลาปกติของการเปลี่ยนเวร", category: "วันเวลา", chapter: "5", status: "ตรวจแล้ว", detail: "ตอน 4 วัดได้ราวเจ็ดนาที ตอน 5 ยามกลับก่อนเพราะลืมไม้ห้อยเอว จึงต้องให้ทั้งคู่หลบก่อนครบเวลา" } },
  { id: "moon-check-verse", tool: "continuity", values: { title: "อย่าเปิดเผยชื่อในวรรคสุดท้ายก่อนฉากเฉลย", category: "กฎของโลก", chapter: "17", status: "รอตรวจ", detail: "ตอน 8 เห็นเพียงเงาหมึก ตอน 17 เห็นตัวหมึกเคลื่อน ติดตามร่างตอน 21 ให้เป็นฉากแรกที่ผู้อ่านเห็นชื่อเต็ม" } },
];

type PreviewPlanning = { characters: WriterCharacter[]; planningEntries: PlanningEntry[] };

function storyPlanning(id: string, characters: [WriterCharacter, WriterCharacter], notes: {
  world: { title: string; category: string; detail: string };
  relationship: { title: string; detail: string };
  foreshadow: { title: string; setup: string; setupChapter: string; payoff: string; payoffChapter: string; status: string };
}): PreviewPlanning {
  return {
    characters,
    planningEntries: [
      { id: `${id}-world`, tool: "world", values: notes.world },
      { id: `${id}-relationship`, tool: "relationships", values: { ...notes.relationship, from: characters[0].id, to: characters[1].id } },
      { id: `${id}-foreshadow`, tool: "foreshadowing", values: notes.foreshadow },
    ],
  };
}

export const previewWriterPlanning: Partial<Record<string, PreviewPlanning>> = {
  moon: { characters: moonPlanningCharacters, planningEntries: moonPlanningEntries },
  sky: storyPlanning("sky", [
    { id: "sky-rain", name: "เรน", image: "/images/writer-characters/sky-rain.webp", role: "ช่างซ่อมเข็มทิศ", goal: "ตามหาคนที่ลบชื่อเขาออกจากบันทึกของเมือง" },
    { id: "sky-luna", name: "ลูนา", image: "/images/writer-characters/sky-luna.webp", role: "นักอ่านแผนที่ดวงดาว", goal: "พาเรนข้ามสะพานหมอกก่อนเมืองปิดประตู" },
  ], {
    world: { title: "สะพานเหนือทะเลหมอก", category: "สถานที่", detail: "สะพานเปิดหลังระฆังดังผิดเวลาเพียงเจ็ดนาที โคมดวงสุดท้ายดับเมื่อเวลากลับบ้านหมดลง" },
    relationship: { title: "ร่วมทางแต่ขัดแย้งเรื่องปลายทาง", detail: "ลูนาช่วยเรนตามหาความทรงจำ ทั้งที่จดหมายเตือนว่าความทรงจำของเขาอาจแลกกับทางกลับบ้านของเธอ" },
    foreshadow: { title: "ลายมือที่ลงวันที่พรุ่งนี้", setup: "จดหมายใช้ชื่อเล่นที่มีเพียงพ่อของเรนเคยเรียก", setupChapter: "1", payoff: "เรนเป็นคนเขียนจดหมายจากเมืองฝั่งตรงข้าม ก่อนยอมเสียความทรงจำเพื่อส่งมันกลับมา", payoffChapter: "12", status: "วางแผน" },
  }),
  stars: storyPlanning("stars", [
    { id: "stars-ira", name: "ไอรา", image: "/images/writer-characters/stars-ira.webp", role: "เจ้าหน้าที่สถานีรับสัญญาณ", goal: "ตามหาต้นตอของเสียงที่เรียกชื่อพี่ชาย" },
    { id: "stars-kiran", name: "คีรัน", image: "/images/writer-characters/stars-kiran.webp", role: "ช่างประจำสถานี", goal: "กู้ข้อมูลจากเสารับสัญญาณก่อนศูนย์ควบคุมสั่งตัดไฟ" },
  ], {
    world: { title: "วงโคจรเงียบ", category: "กฎของโลก", detail: "ทุกคืนสถานีมีเวลาเจ็ดสิบวินาทีรับสัญญาณโดยไม่มีการรบกวนจากศูนย์ควบคุม" },
    relationship: { title: "คู่หูที่ปิดบังหน้าที่ของตัวเอง", detail: "คีรันช่วยไอราถอดรหัส แต่ไม่ยอมบอกว่าเป็นคนซ่อมเครื่องส่งให้ยานที่หายไป" },
    foreshadow: { title: "เสียงเคาะสามครั้ง", setup: "ต้นคลื่นทุกชุดเริ่มด้วยจังหวะที่พี่ชายไอราเคยใช้เคาะประตู", setupChapter: "2", payoff: "จังหวะเคาะคือหลักฐานว่าสัญญาณมาจากคนที่ยังมีชีวิต ไม่ใช่ข้อความอัตโนมัติจากยาน", payoffChapter: "17", status: "เฉลยแล้ว" },
  }),
  summer: storyPlanning("summer", [
    { id: "summer-min", name: "มิน", image: "/images/writer-characters/summer-min.webp", role: "ลูกสาวเจ้าของร้านเช่าวิดีโอ", goal: "เก็บของให้ทันก่อนขายร้าน" },
    { id: "summer-ton", name: "ต้น", image: "/images/writer-characters/summer-ton.webp", role: "เพื่อนสมัยมัธยมของมิน", goal: "คืนเทปให้เจ้าของก่อนชั้นวางถูกยกออก" },
  ], {
    world: { title: "ร้านเช่าวิดีโอริมน้ำ", category: "สถานที่", detail: "ร้านปิดสิ้นเดือน ลูกค้าจึงเหลือเวลารับเทปที่ฝากไว้เพียงสองเสาร์" },
    relationship: { title: "เพื่อนเก่าที่ค้างคำลา", detail: "ทั้งคู่กลับมาสนิทจากการตามหาเจ้าของเทป แต่ต้นยังอยากรู้ว่าทำไมมินจากไปโดยไม่บอก" },
    foreshadow: { title: "เทปเปล่าที่ติดชื่อมิน", setup: "ต้นห้ามมินทิ้งม้วนที่ไม่มีภาพ", setupChapter: "2", payoff: "ม้วนเทปมีแต่เสียงที่ต้นอัดไว้ในคืนที่รู้ว่ามินกำลังจะย้ายไป", payoffChapter: "14", status: "ปูปมแล้ว" },
  }),
  city: storyPlanning("city", [
    { id: "city-rin", name: "ริน", image: "/images/writer-characters/city-rin.webp", role: "เจ้าหน้าที่กู้ภัย", goal: "ตามหาน้องชายในเขตที่ถูกตัดไฟ" },
    { id: "city-krit", name: "กฤต", image: "/images/writer-characters/city-krit.webp", role: "วิศวกรระบบไฟฟ้า", goal: "กู้บันทึกการตัดไฟโดยไม่กระทบการช่วยเหลือ" },
  ], {
    world: { title: "เครือข่ายไฟฟ้าใต้เมือง", category: "กฎของโลก", detail: "ไฟสำรองของอุโมงค์จ่ายได้ยี่สิบนาที การเปิดระบบหลักจะล้างบันทึกคำสั่งตัดไฟย้อนหลัง" },
    relationship: { title: "ผู้ร่วมทางที่มีเส้นตายคนละแบบ", detail: "รินต้องรีบเปิดทางหนี ส่วนกฤตต้องรักษาหลักฐานที่ชี้ว่าการดับไฟไม่ใช่อุบัติเหตุ" },
    foreshadow: { title: "จุดดับที่ไม่มีบ้านคน", setup: "แผนที่แสดงจุดดับบนลานจอดรถที่ไม่มีมิเตอร์", setupChapter: "4", payoff: "ตำแหน่งนั้นคือทางลงอุโมงค์ที่ระบบลบออกจากแผนผัง แต่ยังใช้สายไฟร่วมกันอยู่", payoffChapter: "29", status: "เฉลยแล้ว" },
  }),
  sakura: storyPlanning("sakura", [
    { id: "sakura-jiang", name: "เจียงหลาน", image: "/images/writer-characters/sakura-jiang.webp", role: "ผู้ดูแลไร่ชาของตระกูล", goal: "ตรวจบัญชีให้ครบก่อนเจ้าหนี้ยึดไร่" },
    { id: "sakura-wei", name: "เว่ยเฉิน", image: "/images/writer-characters/sakura-wei.webp", role: "อดีตคู่หมั้นและตัวแทนเจ้าหนี้", goal: "ชะลอการยึดไร่โดยไม่เปิดเผยว่าตนเคยจ่ายหนี้แทน" },
  ], {
    world: { title: "กติกาชาประจำฤดู", category: "กฎของโลก", detail: "ไร่ขายชาได้หลังผู้ดูแลคนใหม่ลงตราตระกูลเท่านั้น การเลื่อนพิธีรับมรดกจึงหมายถึงการสูญรายได้ทั้งฤดู" },
    relationship: { title: "อดีตคู่หมั้นที่ต้องตรวจบัญชีร่วมกัน", detail: "เจียงหลานคิดว่าถูกทอดทิ้ง ส่วนเว่ยเฉินไม่ยอมรับว่าการจากไปเป็นเงื่อนไขที่เขาตกลงกับเจ้าหนี้" },
    foreshadow: { title: "บัญชีหนี้ลบยอดทุกวันขึ้นหนึ่งค่ำ", setup: "จำนวนเงินลดลงโดยไม่มีใบรับเงินจากคนงานไร่", setupChapter: "2", payoff: "สำเนาใบโอนจากตลาดชายแดนระบุว่าเว่ยเฉินจ่ายให้ทุกเดือนตั้งแต่วันเดินทาง", payoffChapter: "7", status: "เฉลยแล้ว" },
  }),
  rain: storyPlanning("rain", [
    { id: "rain-prae", name: "แพร", image: "/images/writer-characters/rain-prae.webp", role: "คนล้างฟิล์มในร้านของพ่อ", goal: "ตามหาที่มาของภาพแม่หน้าโรงหนังเก่า" },
    { id: "rain-phop", name: "ภพ", image: "/images/writer-characters/rain-phop.webp", role: "เจ้าของฟิล์มม้วนสุดท้าย", goal: "คืนภาพให้คนในฟิล์มก่อนร้านปิดถาวร" },
  ], {
    world: { title: "ร้านล้างฟิล์มก่อนปิดกิจการ", category: "สถานที่", detail: "ห้องมืดเปิดถึงวันศุกร์เท่านั้น หลังจากนั้นเจ้าของอาคารจะตัดน้ำและขนเครื่องล้างออก" },
    relationship: { title: "คู่สืบจากความทรงจำคนละบ้าน", detail: "ภพจำสถานที่ได้ ส่วนแพรจำคนในภาพได้ ทั้งคู่ต้องเทียบภาพคนละม้วนเพื่อรู้ว่าใครเป็นคนถ่าย" },
    foreshadow: { title: "เงาคนถ่ายในกระจกโรงหนัง", setup: "เงาสะท้อนมีรอยขาดตรงขอบเสื้อแขนซ้าย", setupChapter: "2", payoff: "แพรพบเสื้อตัวเดิมของพ่อในตู้ห้องมืดและรู้ว่าพ่ออยู่ที่นั่นด้วย", payoffChapter: "8", status: "ปูปมแล้ว" },
  }),
  lemon: storyPlanning("lemon", [
    { id: "lemon-namwan", name: "น้ำหวาน", image: "/images/writer-characters/lemon-namwan.webp", role: "คนช่วยขายน้ำมะนาวช่วงปิดเทอม", goal: "เก็บเงินซ่อมจักรยานก่อนเปิดเทอม" },
    { id: "lemon-natee", name: "นที", image: "/images/writer-characters/lemon-natee.webp", role: "เพื่อนบ้านที่คอยหาวัตถุดิบ", goal: "หาที่ตั้งร้านใหม่ก่อนเทศบาลย้ายแผงค้า" },
  ], {
    world: { title: "หน้าร้านน้ำมะนาวของยาย", category: "สถานที่", detail: "ยายเปิดร้านทุกบ่าย คนงานแวะซื้อเชื่อได้ เพราะได้เงินค่าแรงพร้อมกันวันเสาร์" },
    relationship: { title: "คู่หูที่คิดต้นทุนคนละแบบ", detail: "น้ำหวานจดทุกแก้วเป็นเงิน นทีเอาผักมาแลกและชวนคนในซอยช่วยขนร้าน" },
    foreshadow: { title: "ชื่อที่ยายวงไว้ในสมุด", setup: "ยายขอให้น้ำหวานเว้นช่องทวงเงินของคนที่ชื่อถูกวง", setupChapter: "1", payoff: "คนในสมุดทยอยมาช่วยย้ายร้าน เพราะครั้งหนึ่งยายให้พักจ่ายตอนที่พวกเขาขาดรายได้", payoffChapter: "6", status: "ปูปมแล้ว" },
  }),
};

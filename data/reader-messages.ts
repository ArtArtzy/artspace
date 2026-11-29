export const messagesHref = "/messages";

export type InboxMessage = {
  id: string;
  sender: "contact" | "self";
  text: string;
  time: string;
  day?: string;
  delivery?: "อ่านแล้ว" | "ส่งแล้ว";
};

export type InboxThread = {
  id: string;
  name: string;
  avatar: string;
  profile: "reader" | "rain" | "ink";
  previewTime: string;
  day: string;
  unread: number;
  request?: boolean;
  messages: InboxMessage[];
};

export const inboxThreads: InboxThread[] = [
  {
    id: "moonlight", name: "Moonlight", avatar: "/images/writers/moonlit.webp", profile: "reader", previewTime: "14:32", day: "วันนี้", unread: 2,
    messages: [
      { id: "moon-1", sender: "contact", text: "สวัสดีค่ะ เห็นรีวิว The Clockwork Garden ของคุณแล้วอยากอ่านตามเลย ชอบตรงไหนที่สุดคะ?", time: "14:20" },
      { id: "moon-2", sender: "self", text: "ชอบการสร้างโลกครับ เมืองในเรื่องมีกลิ่นอายแบบนิทาน แต่พออ่านไปเรื่อย ๆ ก็มีอะไรให้เดาเยอะกว่าที่คิด", time: "14:25", delivery: "อ่านแล้ว" },
      { id: "moon-3", sender: "contact", text: "น่าสนใจเลยค่ะ ช่วงนี้กำลังหาแฟนตาซีที่อ่านแล้วได้ค่อย ๆ ตามเก็บรายละเอียดพอดี", time: "14:29" },
      { id: "moon-4", sender: "contact", text: "ขอบคุณมากนะคะที่แนะนำเรื่องนี้ เดี๋ยวคืนนี้ลองเปิดอ่านค่ะ", time: "14:32" },
    ],
  },
  {
    id: "inksora", name: "InkSora", avatar: "/images/writers/lunarblack.webp", profile: "rain", previewTime: "12:15", day: "วันนี้", unread: 1,
    messages: [
      { id: "ink-1", sender: "contact", text: "ตอนล่าสุดจบตรงที่เจอจดหมายพอดี ผมย้อนกลับไปอ่านตอนแรกใหม่เลยครับ", time: "12:02" },
      { id: "ink-2", sender: "self", text: "ขอบคุณที่อ่านนะครับ จดหมายฉบับนั้นจะกลับมาอีกทีในตอนหน้า", time: "12:09", delivery: "อ่านแล้ว" },
      { id: "ink-3", sender: "contact", text: "รอติดตามตอนต่อไปอยู่นะครับ อยากรู้แล้วว่าใครเป็นคนเขียนจดหมาย", time: "12:15" },
    ],
  },
  {
    id: "rainymew", name: "RainyMew", avatar: "/images/writers/rainymew.webp", profile: "reader", previewTime: "เมื่อวาน", day: "เมื่อวาน", unread: 0,
    messages: [
      { id: "rain-1", sender: "self", text: "ถ้าอยากอ่านเรื่องสั้นบรรยากาศสบาย ๆ ลอง Lemon Days ดูนะครับ", time: "18:40", delivery: "อ่านแล้ว" },
      { id: "rain-2", sender: "contact", text: "เรื่องนี้สนุกมากเลยค่ะ อ่านจบแล้วชอบฉากที่ทั้งคู่เจอกันในร้านกาแฟที่สุด", time: "20:08" },
    ],
  },
  {
    id: "storylab", name: "StoryLab", avatar: "/images/writers/mirae.webp", profile: "ink", previewTime: "เมื่อวาน", day: "เมื่อวาน", unread: 0,
    messages: [
      { id: "story-1", sender: "self", text: "ดีใจที่ได้คุยกันในวงแลกอ่านวันนี้นะครับ มุมที่คุณเล่าเรื่องฉากเปิดมีประโยชน์มากเลย", time: "16:34", delivery: "อ่านแล้ว" },
      { id: "story-2", sender: "contact", text: "ยินดีที่ได้รู้จักครับ ถ้าว่างรอบหน้าไว้มาแลกต้นฉบับกันอีกนะครับ", time: "16:51" },
    ],
  },
  {
    id: "nextchapter", name: "NextChapter", avatar: "/images/writers/sunpanel.webp", profile: "rain", previewTime: "วันจันทร์", day: "วันจันทร์", unread: 0,
    messages: [
      { id: "next-1", sender: "self", text: "ชอบน้ำเสียงของตัวละครในบทแรกนะครับ เขียนต่อไปได้เลย อยากอ่านบทถัดไปแล้ว", time: "10:18", delivery: "อ่านแล้ว" },
      { id: "next-2", sender: "contact", text: "ขอบคุณสำหรับกำลังใจครับ ตอนนี้เริ่มร่างบทที่สองแล้ว", time: "11:02" },
    ],
  },
  {
    id: "paperfern", name: "PaperFern", avatar: "/images/writers/cloudletter.webp", profile: "reader", previewTime: "09:10", day: "วันนี้", unread: 0, request: true,
    messages: [{ id: "paper-1", sender: "contact", text: "สวัสดีค่ะ เห็นโพสต์ชวนแลกหนังสือในห้องนิยาย ถ้ายังหาคู่แลกอ่านอยู่ เราสนใจค่ะ", time: "09:10" }],
  },
];

export function countUnreadMessages(threads: readonly InboxThread[], blockedContacts: ReadonlySet<string>) {
  return threads.reduce((count, thread) => blockedContacts.has(thread.name) ? count : count + thread.unread, 0);
}

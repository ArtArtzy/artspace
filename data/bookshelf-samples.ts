import type { ReadModeId } from "@/components/ReadSubMenu";

type SampleStory = { title: string; mode: ReadModeId; episode?: number };

export const bookshelfSamples: SampleStory[] = [
  { title: "แสงระหว่างบรรทัด", mode: "novel", episode: 28 },
  { title: "Lemon Days", mode: "novel", episode: 32 },
  { title: "The Clockwork Garden", mode: "novel", episode: 16 },
  { title: "Blood Moon", mode: "novel" },
  { title: "เส้นทางสีคราม", mode: "novel", episode: 12 },
  { title: "Sky of Tomorrow", mode: "cartoon" },
  { title: "Not Just Friends (BTS)", mode: "fanfic", episode: 13 },
  { title: "การ์ตูนแฟนตาซี: มังกรเหนือเมฆา", mode: "cartoon", episode: 8 },
  { title: "The Starless Archive", mode: "novel", episode: 20 },
  { title: "หน้าต่างของความทรงจำ", mode: "novel", episode: 8 },
  { title: "City of Echoes", mode: "novel", episode: 29 },
  { title: "การ์ตูนไซไฟ: นครโฮโลแกรม", mode: "cartoon", episode: 14 },
  { title: "Love in Parallel (Harry Potter)", mode: "fanfic", episode: 5 },
  { title: "The Villain's Side (Harry Potter)", mode: "fanfic" },
  { title: "การ์ตูนวาย: ทางกลับบ้านใต้ฝนดาว", mode: "cartoon", episode: 4 },
  { title: "Our Classroom (SEVENTEEN)", mode: "fanfic" },
  { title: "การ์ตูนยูริ: เรือนกระจกของวันพรุ่งนี้", mode: "cartoon" },
  { title: "การ์ตูนวาย: เจ้าของร้านแผ่นเสียง", mode: "cartoon", episode: 6 },
];

export const finishedHistorySamples: SampleStory[] = [
  { title: "Parallel World", mode: "novel", episode: 25 },
];

import { writerSlug } from "@/components/writerData";
import type { CategoryBook } from "@/data/categoryBooks";
import { getCatalogBookKey } from "@/data/storyCovers";
import catalogWriters from "@/data/writer-catalog-accounts.json";

type WriterAccount = {
  slug: string;
  name: string;
  image: string;
  bio: string;
  followers?: string;
  penNames: string[];
  penFollowers?: Partial<Record<string, string>>;
  memberSince?: string;
  bioImage?: { src: string; width: number; height: number; alt: string };
  earnedBadges: string[];
  followingPens: string[];
  socialLinks?: { platform: "facebook" | "instagram" | "x" | "email"; href: string }[];
};

export const featuredWriterAccounts: WriterAccount[] = [
  {
    slug: "booklover",
    name: "BookLover",
    image: "/images/profile-arn.webp",
    bio: "สวัสดีครับ ผม BookLover 📚 อ่านทั้งเรื่องลึกลับที่ชวนเดาตอนจบและนิยายชีวิตประจำวันที่ค่อย ๆ เล่าเรื่องความสัมพันธ์ของคนธรรมดา\n\nเวลาว่างชอบไปนั่งตามร้านหนังสือ จดรายละเอียดเล็ก ๆ ที่สะดุดตาไว้ แล้วค่อยหยิบกลับมาเขียนเป็นเรื่องสั้น ถ้ามีหนังสือที่อยากชวนคุย ฝากชื่อเรื่องไว้ได้เลยครับ 🌿",
    followers: "3.9K",
    penNames: ["LunarBlack", "Moonlit", "PloyJune"],
    penFollowers: { ployjune: "1.2K" },
    memberSince: "2023-01-01",
    bioImage: { src: "/images/community/community-hero-reading-room.webp", width: 1536, height: 512, alt: "กลุ่มนักอ่านกำลังคุยกันในห้องสมุด" },
    earnedBadges: ["นักวิจารณ์ดาวรุ่ง", "นักอ่านตัวยง", "Y are U so CUTE"],
    followingPens: ["purplemoon", "AkiStudio", "Mirae", "PanelDawn", "StoryLab", "Kuroi", "VelvetNote"],
    socialLinks: [
      { platform: "email", href: "mailto:booklover@example.com" },
    ],
  },
  {
    slug: "mew-day",
    name: "Mew Day",
    image: "/images/writers/rainymew.webp",
    bio: "ชอบเขียนแฟนฟิคเกี่ยวกับมิตรภาพ เพลงที่เปิดวนทั้งคืน และบทสนทนาที่พูดไม่จบ 🌙\n\nถ้าเจอเรื่องไหนที่ชอบ เก็บไว้เล่าให้ฟังได้นะคะ ชอบอ่านมุมมองของคนอ่านพอ ๆ กับตอนที่ได้เขียนเอง",
    followers: "2.7K",
    penNames: ["purplemoon", "rainymew", "VelvetNote"],
    penFollowers: { velvetnote: "2.4K" },
    memberSince: "2023-07-12",
    earnedBadges: ["นักอ่านตัวยง", "Y are U so CUTE", "นักอ่านข้ามคืน"],
    followingPens: ["LunarBlack", "AkiStudio", "Moonlit", "CloudLetter"],
  },
  {
    slug: "aki-nook",
    name: "Aki Nook",
    image: "/images/writers/akistudio.webp",
    bio: "เริ่มจากวาดภาพประกอบให้เรื่องที่ตัวเองชอบ แล้วค่อย ๆ กลายเป็นคนเขียนการ์ตูนไปด้วย 🎨\n\nที่นี่มีทั้งเมืองบนฟ้า ร้านเล็ก ๆ ริมทะเล และตัวละครที่ยังหาที่ทางของตัวเองอยู่",
    followers: "3.1K",
    penNames: ["AkiStudio", "SunPanel"],
    penFollowers: { sunpanel: "3.4K" },
    memberSince: "2022-11-04",
    earnedBadges: ["นักอ่านตัวยง", "เพื่อนนักเขียน"],
    followingPens: ["CloudLetter", "Kuroi", "PloyJune", "MirrorInk"],
  },
  {
    slug: "ink-and-tea",
    name: "Ink & Tea",
    image: "/images/writers/mirae.webp",
    bio: "มักพกสมุดเล่มเล็กติดตัว เผื่อเจอบทสนทนาที่อยากจำ ☕\n\nช่วงนี้กำลังอ่านเรื่องสั้นและเขียนเรื่องเกี่ยวกับเมืองที่คนเดินทางกลับมาเจอกันอีกครั้ง",
    followers: "1.9K",
    penNames: ["Mirae", "StoryLab", "MirrorInk"],
    penFollowers: { mirae: "2.8K", storylab: "1.6K", mirrorink: "947" },
    memberSince: "2024-02-18",
    earnedBadges: ["นักวิจารณ์ดาวรุ่ง", "นักรีวิวสม่ำเสมอ"],
    followingPens: ["PloyJune", "Moonlit", "rainymew", "felixs"],
  },
  {
    slug: "night-desk",
    name: "Night Desk",
    image: "/images/writers/kuroi.webp",
    bio: "ชอบเรื่องเล่าที่เริ่มจากคำถามเล็ก ๆ แล้วพาเราไปไกลกว่าที่คิด ✍️\n\nเขียนแฟนตาซี แฟนฟิค และการ์ตูนตามจังหวะที่เรื่องนั้นเหมาะจะเล่าครับ",
    followers: "2.3K",
    penNames: ["Kuroi", "felixs", "sorayoru"],
    memberSince: "2023-10-06",
    earnedBadges: ["นักอ่านตัวยง", "นักอ่านข้ามคืน", "เพื่อนนักเขียน"],
    followingPens: ["LunarBlack", "purplemoon", "PanelDawn", "StoryLab"],
  },
  {
    slug: "paper-harbor",
    name: "Paper Harbor",
    image: "/images/writers/cloudletter.webp",
    bio: "ชอบการ์ตูนที่ใช้ภาพเล่าเรื่องแทนบทพูด และเรื่องสั้นที่อ่านจบได้ระหว่างเดินทาง 🌤️\n\nกำลังลองเล่าเรื่องเมืองเล็ก ๆ ผ่านชีวิตของคนที่มาถึงที่นั่นเป็นครั้งแรก",
    followers: "1.5K",
    penNames: ["CloudLetter", "PanelDawn"],
    penFollowers: { cloudletter: "2.2K", paneldawn: "1.8K" },
    memberSince: "2024-04-21",
    earnedBadges: ["Y are U so CUTE", "เพื่อนนักเขียน"],
    followingPens: ["AkiStudio", "SunPanel", "VelvetNote", "Mirae"],
  },
];

const sampleBios: Record<string, string[]> = {
  novel: [
    "ชอบเก็บบทสนทนาจากชีวิตประจำวันมาเขียนเป็นนิยาย เวลาอ่านจบแล้วอยากชวนคุยเรื่องไหนก็ฝากข้อความไว้ได้เลยค่ะ 📖",
    "เขียนเรื่องสั้นและนิยายในวันว่าง ชอบเรื่องที่พออ่านจบแล้วเรายังจำสถานที่กับตัวละครได้อีกนาน",
    "ชอบอ่านนิยายปริศนาและเรื่องราวในเมืองเล็ก ๆ มักเริ่มต้นเรื่องใหม่จากฉากที่อยากไปเห็นด้วยตัวเอง",
  ],
  fanfic: [
    "เขียนแฟนฟิคตอนที่อยากรู้ว่าตัวละครจะทำยังไงถ้าได้เจอกันอีกครั้ง ชอบอ่านคอมเมนต์เดาตอนต่อไปมากค่ะ 🌙",
    "ที่นี่เก็บเรื่องของตัวละครโปรดเอาไว้หลายจักรวาล บางเรื่องเริ่มจากเพลงที่ฟังวนอยู่ทั้งคืน",
    "สลับอ่านกับเขียนตามช่วงที่ว่าง ชอบลองให้ตัวละครที่คุ้นเคยได้อยู่ในสถานที่ใหม่ ๆ",
  ],
  cartoon: [
    "สเก็ตช์การ์ตูนไว้ระหว่างนั่งรถกลับบ้าน ชอบวาดตัวละครกับสถานที่ที่อยากแวะไปอยู่สักวัน 🎨",
    "เล่าเรื่องผ่านภาพกับบทสนทนาสั้น ๆ เวลาว่างชอบลองจัดช่องใหม่ให้จังหวะอ่านเข้ากับอารมณ์ของฉาก",
    "ชอบวาดฉากเมืองและมุมเงียบ ๆ ในร้านหนังสือ ที่นี่เป็นที่รวมเรื่องที่ค่อย ๆ ทำเสร็จทีละตอน",
  ],
};

const sampleBadges = [
  ["นักอ่านตัวยง"],
  ["นักวิจารณ์ดาวรุ่ง", "นักรีวิวสม่ำเสมอ"],
  ["นักอ่านตัวยง", "เพื่อนนักเขียน"],
  ["นักอ่านข้ามคืน"],
];
const suggestedPens = featuredWriterAccounts.flatMap(account => account.penNames);

export const writerAccounts: WriterAccount[] = [
  ...featuredWriterAccounts,
  {
    slug: "plai-muek",
    name: "ปลายหมึก",
    image: "/images/writers/felixs.webp",
    bio: "เขียนเรื่องของเพื่อนบ้าน บทสนทนาที่ได้ยินระหว่างทาง และเรื่องเล็ก ๆ ที่อยากเก็บไว้",
    penNames: ["ปลายหมึก"],
    earnedBadges: [],
    followingPens: [],
  },
  ...catalogWriters.accounts.map(({ mode, ...account }, index) => ({
    ...account,
    bio: sampleBios[mode][index % sampleBios[mode].length],
    earnedBadges: sampleBadges[index % sampleBadges.length],
    followers: String(28 + (index * 73) % 771),
    penFollowers: Object.fromEntries(account.penNames.map((name, penIndex) => [
      writerSlug(name), String(15 + (index * 71 + penIndex * 119) % 613),
    ])),
    followingPens: [suggestedPens[index % suggestedPens.length], suggestedPens[(index + 5) % suggestedPens.length]],
  })),
];

const accountsBySlug = new Map(writerAccounts.flatMap(account =>
  [account.slug, writerSlug(account.name), ...account.penNames.map(writerSlug)].map(slug => [slug, account] as const),
));
const catalogCredits: Record<string, string | undefined> = catalogWriters.credits;

export function withCatalogPenName<T extends Pick<CategoryBook, "author" | "title" | "category" | "mode" | "projectId">>(book: T): T & { legacyAuthor?: string } {
  if (book.projectId) return book;
  const author = catalogCredits[getCatalogBookKey(book)];
  return author && author !== book.author ? { ...book, author, legacyAuthor: book.author } : book;
}

export function getWriterAccount(nameOrSlug: string) {
  return accountsBySlug.get(writerSlug(nameOrSlug));
}

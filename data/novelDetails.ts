import {
  categoryBooks,
  fanficFandomByCategory,
  type CategoryBook,
} from "@/data/categoryBooks";
import { discoverySections } from "@/data/discoverySections";
import additionalCatalogBooks from "@/data/additionalCatalogBooks.json";
import type { BookRating } from "@/data/bookRatings";
import { getStoryChatSample } from "@/data/storyChatSamples";
import { storyIntroductions } from "@/data/storyIntroductions";
import { resolveStoryStatus } from "@/data/storyStatus";
import { normalizeSecondaryCategories } from "@/data/storyCategories";
import { getCatalogBookKey, getCatalogBookMode, getCatalogBookTitle, getPreviewStoryCover, withStoryCover } from "@/data/storyCovers";
import { isAgeRestrictedGenre } from "@/data/reader-preferences";
import { getWriterAccount, withCatalogPenName } from "@/data/writerAccounts";
import { getWriterProfile, writerSlug } from "@/components/writerData";
import type { ReadModeId } from "@/components/ReadSubMenu";

const extraNovels: CategoryBook[] = [
  {
    title: "The Starless Archive",
    author: "Moonlit",
    category: "ลึกลับ",
    episodes: "32",
    views: "482K",
    likes: "12.6K",
    image: "/images/book-city-echoes.webp",
  },
  {
    title: "The Clockwork Garden",
    author: "AkiStudio",
    category: "แฟนตาซี",
    episodes: "24",
    views: "386K",
    likes: "10.8K",
    image: "/images/category-books/fantasy-04.webp",
  },
];

const catalogEntries = [
  ...discoverySections.flatMap((section) => section.books),
  ...extraNovels.map((book) => withStoryCover(withCatalogPenName(book))),
  ...Object.values(categoryBooks).flat(),
  ...(additionalCatalogBooks as CategoryBook[]),
];
const addedBookKeys = new Set(additionalCatalogBooks.map(getCatalogBookKey));

export function isAdditionalCatalogBook(book: Pick<CategoryBook, "title" | "category">) {
  return addedBookKeys.has(getCatalogBookKey(book));
}

function resolveCatalogRating(book: Pick<CategoryBook, "category" | "bookRating">): BookRating {
  return isAgeRestrictedGenre(book.category) ? "NC-17" : book.bookRating ?? "PG-15";
}

const booksByKey = new Map<string, CategoryBook & { bookRating: BookRating }>();
for (const book of catalogEntries) {
  const key = getCatalogBookKey(book);
  if (!booksByKey.has(key)) booksByKey.set(key, { ...book, bookRating: resolveCatalogRating(book) });
}
const catalog = [...booksByKey.values()];

export { getCatalogBookMode, getCatalogBookTitle };

export function getCatalogBooksByMode(mode: ReadModeId) {
  return catalog.filter((book) => getCatalogBookMode(book) === mode);
}

const genreSynopses: Record<string, string> = {
  แฟนตาซี:
    "เมื่อหมู่เกาะลอยฟ้าเริ่มร่วงหล่นจากท้องฟ้าทีละแห่ง ‘เรน’ เด็กหนุ่มผู้ซ่อมเข็มทิศในเมืองชายขอบ ได้รับจดหมายจากพ่อที่หายตัวไปเมื่อสิบปีก่อน จดหมายนั้นพาเขาไปพบกับ ‘ลูนา’ นักอ่านแผนที่ดวงดาว ผู้เชื่อว่าดินแดนเหนือเมฆยังซ่อนวันพรุ่งนี้เอาไว้ ทั้งคู่จึงออกเดินทางตามเส้นทางที่ไม่มีอยู่บนแผนที่ โดยไม่รู้ว่าทุกครั้งที่ใช้เข็มทิศ ความทรงจำหนึ่งจะหายไปตลอดกาล",
  โรแมนติก:
    "‘นับดาว’ กลับมาเปิดร้านหนังสือเล็ก ๆ ของคุณยาย หลังจากใช้ชีวิตในเมืองใหญ่มานานห้าปี ที่นี่เธอพบ ‘ธาม’ ลูกค้าประจำที่ชอบทิ้งข้อความสั้น ๆ ไว้ในหนังสือมือสอง จากคำทักทายที่ไม่มีชื่อผู้ส่ง ค่อย ๆ กลายเป็นบทสนทนาที่ช่วยเยียวยาสองหัวใจ แต่เมื่ออดีตที่ต่างคนต่างเก็บไว้เดินทางกลับมา ทั้งคู่จะกล้าเขียนตอนจบครั้งใหม่ด้วยกันหรือเปล่า",
  ลึกลับ:
    "จดหมายที่ไม่มีผู้ส่งมาถึง ‘เมธา’ ในคืนเดียวกับที่หอนาฬิกาเก่าหยุดเดิน ภายในมีภาพถ่ายของคนเจ็ดคน และวันเวลาของเหตุการณ์ที่ยังไม่เกิดขึ้น ยิ่งตามหาความจริง เขายิ่งพบว่าคนในภาพล้วนเกี่ยวข้องกับการหายตัวไปของน้องสาวเมื่อสิบสองปีก่อน และชื่อสุดท้ายในจดหมายก็คือชื่อของเขาเอง",
  สยองขวัญ:
    "บ้านเช่าริมป่ามีกฎเพียงสามข้อ ห้ามเปิดหน้าต่างหลังเที่ยงคืน ห้ามตอบเสียงเรียกจากชั้นบน และห้ามนับจำนวนคนที่โต๊ะอาหาร ‘ริน’ คิดว่ามันเป็นเพียงเรื่องเล่าของเจ้าของบ้าน จนคืนแรกที่เธอได้ยินเสียงแม่ผู้จากไปแล้วเรียกชื่อเธอจากห้องที่ถูกล็อก",
  วาย: "‘เหนือ’ กับ ‘คราม’ เคยเป็นเพื่อนสนิทที่ห่างกันไปโดยไม่มีคำลา การกลับมาพบกันในโปรเจกต์ปีสุดท้ายทำให้ทั้งคู่ต้องเริ่มบทสนทนาที่ค้างอยู่ใหม่อีกครั้ง ระหว่างงานที่ต้องส่ง เพลงที่เคยฟังด้วยกัน และความรู้สึกที่ไม่เคยเปลี่ยน ใครสักคนจะยอมพูดความจริงก่อนฤดูฝนนี้จบลงหรือไม่",
  ยูริ: "เมื่อ ‘พิมพ์’ ย้ายกลับมาอยู่บ้านริมทะเล เธอได้พบกับ ‘อุ่น’ นักวาดภาพผู้มองเห็นสีสันในวันที่เธอเห็นเพียงความว่างเปล่า จากการช่วยกันฟื้นฟูสตูดิโอเล็ก ๆ กลายเป็นความผูกพันที่ค่อย ๆ เติบโต ท่ามกลางคลื่นลม ความฝัน และคำสัญญาว่าครั้งนี้จะไม่ปล่อยมือกันง่าย ๆ",
};

const chapterNames = [
  "จดหมายจากวันพรุ่งนี้",
  "เข็มทิศที่ไม่ชี้ทิศเหนือ",
  "ผู้มาเยือนหลังฝน",
  "แผนที่ที่หายไป",
  "ประตูอีกด้านของเมือง",
  "คำสัญญาใต้แสงดาว",
  "เสียงกระซิบในห้องสมุด",
  "ก่อนตะวันลับขอบฟ้า",
  "บนเส้นทางที่ไม่รู้จัก",
  "ความลับของคนเดินทาง",
  "วันที่เราได้พบกัน",
  "ดาวดวงสุดท้าย",
  "ชื่อที่ถูกลืม",
  "ระหว่างความจริงกับความฝัน",
  "คืนที่โลกเงียบงัน",
  "ใต้ฟ้าเดียวกัน",
  "ร่องรอยบนกระดาษ",
  "เมื่อคำตอบอยู่ใกล้กว่าที่คิด",
  "คนที่ยังรออยู่",
  "การเดินทางครั้งใหม่",
  "แสงจากความมืด",
  "คำสัญญาในวันนั้น",
  "เส้นทางที่แตกต่าง",
  "เราจะได้พบกันอีกไหม",
  "ก่อนพระอาทิตย์ตก",
  "ความจริงที่ถูกซ่อนไว้",
];

export function getCatalogBookSummary(book: CategoryBook) {
  const status = resolveStoryStatus(book);
  return {
    status,
    hasLockedEpisodes: status === "ongoing",
    synopsis: book.synopsis ?? genreSynopses[book.category] ??
      "ชีวิตธรรมดาของคนสองคนเปลี่ยนไป เมื่อจดหมายฉบับหนึ่งพาพวกเขากลับไปพบความฝันที่เคยทิ้งไว้ ระหว่างทางมีทั้งมิตรภาพ ความลับ และทางเลือกที่ไม่อาจย้อนกลับ เรื่องราวของการค้นหาตัวเองและการเริ่มต้นใหม่ แม้จะยังไม่รู้ว่าวันพรุ่งนี้จะเป็นอย่างไร",
    tags: [book.category, "การเดินทาง", "มิตรภาพ", "เติบโต", "ความทรงจำ"],
  };
}

export function findCatalogBook(
  requestedTitle: string,
  requestedMode?: ReadModeId,
) {
  const title = requestedTitle.trim().slice(0, 160);
  const exact = catalogEntries.find(
    (book) => (!requestedMode || getCatalogBookMode(book) === requestedMode) && book.title === title,
  );
  if (exact) return booksByKey.get(getCatalogBookKey(exact));

  const legacyCategory = title.split(" · ", 1)[0];
  const displayTitle = getCatalogBookTitle({ title, category: Object.hasOwn(categoryBooks, legacyCategory) ? legacyCategory : "" });
  const byDisplayTitle = catalog.find(
    (book) =>
      (!requestedMode || getCatalogBookMode(book) === requestedMode) &&
      getCatalogBookTitle(book) === displayTitle,
  );
  if (byDisplayTitle || requestedMode !== "fanfic") return byDisplayTitle;
  return catalog.find((book) =>
    getCatalogBookMode(book) === "fanfic" &&
    `${getCatalogBookTitle(book)} (${fanficFandomByCategory[book.category] ?? "Original Universe"})` === title,
  );
}

export function getCatalogBookOrFallback(requestedTitle: string, requestedMode?: ReadModeId): CategoryBook {
  const title = requestedTitle.trim().slice(0, 160);
  return findCatalogBook(title, requestedMode) ?? {
    ...discoverySections[0].books[1],
    title,
    author: "AkiStudio",
    image: getPreviewStoryCover(title) ?? discoverySections[0].books[1].image,
    bookRating: undefined,
    secondaryCategories: undefined,
  };
}

export function getNovelDetails(requestedTitle: string, requestedMode?: ReadModeId) {
  const book = getCatalogBookOrFallback(requestedTitle, requestedMode);
  const mode = requestedMode ?? getCatalogBookMode(book);
  const authorSlug = writerSlug(book.author);
  const writer = getWriterProfile(authorSlug);
  const writerAccount = getWriterAccount(authorSlug);
  const count = Math.max(1, Number.parseInt(book.episodes, 10) || 26);
  const summary = getCatalogBookSummary(book);
  const chatSample = book.format === "chat" ? getStoryChatSample(book.title) : undefined;
  const storyTitle = getCatalogBookTitle(book);
  const otherBooks = catalog.filter((item) => getCatalogBookMode(item) === mode && getCatalogBookTitle(item) !== storyTitle);
  const sameGenre = otherBooks.filter((item) => item.category === book.category);
  const relatedBooks = (sameGenre.length ? sameGenre : otherBooks.filter((item) => !isAgeRestrictedGenre(item.category)))
    .slice(0, 8)
    .map((item) => ({ ...item, title: getCatalogBookTitle(item) }));
  const date = new Date(Date.UTC(2026, 9, 2));
  const episodes = Array.from({ length: count }, (_, index) => {
    const number = count - index;
    const chatChapter = chatSample?.chapters[number - 1];
    const episode = {
      number,
      title: chatChapter?.title ?? chapterNames[(number - 1) % chapterNames.length],
      chat: chatSample && chatChapter ? { ...chatChapter, participants: chatSample.participants } : undefined,
      date: date.toISOString().slice(0, 10),
      locked: summary.hasLockedEpisodes && number === count,
      isNew: index === 0,
    };
    date.setUTCDate(date.getUTCDate() - (date.getUTCDay() === 5 ? 3 : 4));
    return episode;
  });

  return {
    ...book,
    secondaryCategories: normalizeSecondaryCategories(book.category, book.secondaryCategories),
    title: storyTitle,
    catalogTitle: book.title,
    mode,
    storageTitle: requestedTitle,
    subtitle: requestedTitle.trim().slice(0, 160) === "Sky of Tomorrow" ? "ท้องฟ้าแห่งวันพรุ่งนี้" : "",
    status: summary.status,
    bookRating: resolveCatalogRating(book),
    synopsis: summary.synopsis,
    introduction: storyIntroductions.get(`${mode}:${storyTitle}`),
    authorAvatar: writer?.image ?? writerAccount?.image ?? "/images/profile-arn.webp",
    authorSlug: writer?.slug ?? authorSlug,
    tags: summary.tags,
    episodes,
    relatedBooks,
    continueEpisode: chatSample ? 1 : Math.min(12, count),
  };
}

export type NovelDetails = ReturnType<typeof getNovelDetails>;

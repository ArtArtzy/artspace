import type { NovelDetails } from "@/data/novelDetails";
import { isCommunityImageData } from "@/data/communityAttachments";

type DiscussionMessage = {
  id: string;
  body: string;
  author: string;
  avatar?: string;
  createdAt: number;
  authorRole?: string;
  image?: string;
  likes?: number;
};

export type StoryDiscussion = DiscussionMessage & { episode: number | null; title?: string; views?: number };
export type StoryDiscussionReply = DiscussionMessage & { postId: string; parentId?: string };
export const maxStoryDiscussionReplyLength = 1000;

const changeEvent = "arnspace-story-discussions-change";

function storyIdentity({ mode, authorSlug, catalogTitle }: NovelDetails) {
  return [mode, authorSlug, catalogTitle];
}

function storagePrefix(story: NovelDetails) {
  return `arnspace-story-discussion:${encodeURIComponent(JSON.stringify(storyIdentity(story)))}:`;
}

export function storyDiscussionHeartKey(story: NovelDetails, type: "post" | "reply", id: string) {
  return `arnspace-story-discussion-heart:${JSON.stringify([...storyIdentity(story), type, id])}`;
}

function storedCount(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function isDiscussionMessage(value: unknown, id: string): value is DiscussionMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Partial<DiscussionMessage>;
  return message.id === id && typeof message.body === "string" && typeof message.author === "string"
    && typeof message.createdAt === "number" && Number.isFinite(new Date(message.createdAt).getTime())
    && (message.avatar === undefined || typeof message.avatar === "string")
    && (message.likes === undefined || storedCount(message.likes) === message.likes)
    && (message.authorRole === undefined || typeof message.authorRole === "string")
    && (message.image === undefined || isCommunityImageData(message.image));
}

function isDiscussion(value: unknown, id: string): value is StoryDiscussion {
  return isDiscussionMessage(value, id) && (!("title" in value) || typeof value.title === "string") && "episode" in value
    && (!("views" in value) || storedCount(value.views) === value.views)
    && (value.episode === null || (typeof value.episode === "number" && Number.isInteger(value.episode) && value.episode > 0));
}

function isDiscussionReply(value: unknown, id: string): value is StoryDiscussionReply {
  return isDiscussionMessage(value, id) && "postId" in value && typeof value.postId === "string"
    && (!("parentId" in value) || typeof value.parentId === "string");
}

export function readStoryDiscussions(story: NovelDetails) {
  const prefix = storagePrefix(story);
  const posts: StoryDiscussion[] = [];
  const replies: StoryDiscussionReply[] = [];
  const views = new Map<string, number>();
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key?.startsWith(prefix)) continue;
    try {
      const entry: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      const suffix = key.slice(prefix.length);
      if (suffix.startsWith("views:")) {
        views.set(suffix.slice("views:".length), storedCount(entry));
      } else if (suffix.startsWith("reply:")) {
        if (isDiscussionReply(entry, suffix.slice("reply:".length))) replies.push(entry);
      } else if (isDiscussion(entry, suffix)) posts.push(entry);
    } catch {
      // A damaged post can be skipped while the remaining posts load.
    }
  }
  return { posts, replies, views };
}

export function recordStoryDiscussionView(story: NovelDetails, postId: string) {
  const prefix = storagePrefix(story);
  const key = `${prefix}views:${postId}`;
  try {
    const current = storedCount(Number(localStorage.getItem(key)));
    localStorage.setItem(key, String(current + 1));
  } catch {
    return;
  }
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: prefix }));
}

function saveDiscussionMessage(story: NovelDetails, suffix: string, message: DiscussionMessage) {
  const prefix = storagePrefix(story);
  localStorage.setItem(prefix + suffix, JSON.stringify(message));
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: prefix }));
}

export function saveStoryDiscussion(story: NovelDetails, fields: Omit<StoryDiscussion, "id" | "createdAt">) {
  const body = fields.body.trim();
  if ((!body && !fields.image) || (fields.image !== undefined && !isCommunityImageData(fields.image))) {
    throw new Error("Invalid discussion content");
  }
  const post: StoryDiscussion = { ...fields, body, id: crypto.randomUUID(), createdAt: Date.now() };
  saveDiscussionMessage(story, post.id, post);
}

export function saveStoryDiscussionReply(story: NovelDetails, fields: Omit<StoryDiscussionReply, "id" | "createdAt">) {
  const body = fields.body.trim();
  if (body.length > maxStoryDiscussionReplyLength || (!body && !fields.image)) throw new Error("Invalid reply body");
  if (fields.image !== undefined && !isCommunityImageData(fields.image)) throw new Error("Invalid reply image");
  const reply: StoryDiscussionReply = { ...fields, body, id: crypto.randomUUID(), createdAt: Date.now() };
  saveDiscussionMessage(story, `reply:${reply.id}`, reply);
}

export function subscribeStoryDiscussions(story: NovelDetails, onChange: () => void) {
  const prefix = storagePrefix(story);
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(prefix)) onChange();
  }
  function onLocalChange(event: Event) {
    if ((event as CustomEvent<string>).detail === prefix) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onLocalChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onLocalChange);
  };
}

export function getSampleStoryDiscussions(story: NovelDetails): StoryDiscussion[] {
  const readable = story.episodes.filter(({ locked }) => !locked);
  const latest = readable[0]?.number ?? null;
  const first = readable.at(-1)?.number ?? null;
  const current = readable.find(({ number }) => number === story.continueEpisode)?.number ?? latest;
  const storyTopic = story.mode === "cartoon"
    ? { title: "มีช่องภาพไหนที่ทุกคนหยุดดูนานกว่าปกติไหม", body: "เราชอบช่องที่เว้นให้มองฉากโดยไม่มีบอลลูนคำพูด มันเหมือนเรื่องหยุดให้เรายืนอยู่ตรงนั้นกับตัวละครสักพัก ใครมีช่องโปรดขอแค่เลขตอนกับบรรยากาศก็พอนะคะ มีเพื่อนเพิ่งเริ่มอ่าน" }
    : story.format === "chat"
      ? { title: "ใครชอบตอนที่ตัวละครอ่านแล้วไม่ตอบเหมือนกันบ้าง", body: "บางทีขึ้นว่าอ่านแล้วแค่บรรทัดเดียว แต่ทำให้เราเดาอารมณ์หนักกว่าตอนพิมพ์ยาว ๆ อีกค่ะ อยากรู้ว่าทุกคนอ่านความเงียบแบบเดียวกันไหม คุยกว้าง ๆ แบบไม่เฉลยก็ได้นะ" }
      : { title: "กลับมาอ่านรอบสองแล้วเข้าใจตัวละครต่างจากเดิม", body: "รอบแรกหงุดหงิดที่ตัวละครไม่ยอมพูดตรง ๆ พออ่านช้าลงถึงเห็นว่าหลายครั้งเขาถามไปแล้ว แต่อีกฝ่ายเปลี่ยนเรื่องตลอด ใครเปลี่ยนใจเรื่องตัวละครคนไหนตอนอ่านซ้ำบ้างคะ" };
  const currentTopic = story.title === "Sky of Tomorrow"
    ? { title: "จดหมายที่ลงวันที่พรุ่งนี้มาจากใคร? [สปอยล์]", body: "ตอนแรกคิดว่าเรนในอนาคตส่งมาเตือนตัวเอง แต่ประโยคที่บอกว่าลูนาจะกลับบ้านไม่ได้อาจตั้งใจให้เขาหยุดค้นต่อก็ได้ค่ะ\n\nที่ติดใจคือหมึกใต้ข้อความกำลังจางเหมือนมีอีกคนเขียนทับอยู่ ถ้าจดหมายมีคนเขียนมากกว่าหนึ่งคน ลายมือเรนอาจบอกได้แค่ใครเขียนหน้าซอง ใครอ่านถึงตอนนี้แล้วตีความอีกแบบมาแลกกันนะ ขอเว้นคำตอบจากตอนหลังไว้ก่อนค่ะ" }
    : { title: "ขอคุยเรื่องจังหวะก่อนตัดจบ [สปอยล์ตอนนี้]", body: "อ่านจบแล้วต้องย้อนกลับไปดูช่วงต้นตอน เพราะตอนแรกคิดว่าเป็นรายละเอียดเล็ก ๆ แต่พอรู้ว่าตัวละครกำลังปิดบังอะไรอยู่ ความหมายของฉากนั้นเปลี่ยนไปเลย ใครจับได้ตั้งแต่รอบแรกบ้าง ขอคุยเท่าที่ถึงตอนนี้นะคะ" };
  const posts = [
    { episode: latest, author: "ชาปลายฝน", title: "คุยหลังอ่านตอนล่าสุด ขอไม่สปอยล์ตอนล่วงหน้า", body: "ชอบที่ตอนนี้ให้พื้นที่กับผลของการตัดสินใจครั้งก่อน ตัวละครไม่ได้เปลี่ยนใจทันที แต่เริ่มยอมฟังกันมากขึ้น อยากรู้ว่าคนอื่นอ่านฉากท้ายแล้วรู้สึกโล่งใจหรือระแวงกว่าเดิมครับ" },
    { episode: null, author: "มะปรางอ่านดึก", ...storyTopic },
    { episode: current, author: "ดาวในแก้วชา", ...currentTopic },
    { episode: null, author: "หมึกข้างหน้าต่าง", title: "เรื่องนี้เหมาะกับคนชอบอ่านแนวไหน? (ไม่สปอยล์)", body: "ถ้าชอบเรื่องที่ค่อย ๆ เผยเหตุผลของตัวละคร น่าจะถูกใจค่ะ สองสามตอนแรกเราอ่านทีละตอน แต่พอเริ่มเห็นว่าแต่ละคนต้องการอะไรถึงวางไม่ลง ส่วนตัวชอบความสัมพันธ์ที่เปลี่ยนผ่านการกระทำเล็ก ๆ มากกว่าคำประกาศใหญ่ ๆ" },
    { episode: first, author: "พลอยอ่านบนรถไฟ", title: "อ่านตอนแรกแล้วมีคำถามเรื่องมุมมองของตัวละคร", body: "ตอนเปิดเรื่องเราเผลอเชื่อสิ่งที่ตัวละครคิดทั้งหมด พออ่านจบตอนเริ่มสงสัยว่าเขาอาจรู้เรื่องไม่มากไปกว่าเรา คนที่อ่านต่อแล้วช่วยตอบแบบไม่เฉลยได้ไหมคะว่าควรเก็บข้อสงสัยนี้ไว้" },
    { episode: null, author: "ใบแปะก๊วย", title: "ประโยคไหนที่อยากเก็บไว้อ่านซ้ำ", body: "เราแพ้บทสนทนาที่อีกฝ่ายถามเรื่องธรรมดา แต่จริง ๆ กำลังบอกว่าเป็นห่วง อยากชวนแชร์บรรทัดโปรดกัน ถ้าอยู่ช่วงเฉลยปม ฝากบอกเลขตอนก่อนนะครับ" },
    { episode: first, author: "ข้าวปั้นไส้บ๊วย", title: "ชอบช่วงเปิดตอนมาก อ่านแล้วเห็นบรรยากาศทันที", body: "ชอบที่เรื่องพาเราเข้าไปเห็นว่าตัวละครกำลังทำอะไรอยู่ก่อนค่อยบอกว่าเป็นใคร ไม่ต้องหยุดจำชื่อหลายคนพร้อมกัน เก็บเรื่องนี้ไว้ในลิสต์อ่านก่อนนอนแล้วค่ะ" },
    { episode: null, author: "บ่ายสามหน้าฝน", title: "ถ้าให้เลือกเพลงเปิดเรื่องหนึ่งเพลง จะเลือกอะไร", body: "เรานึกถึงเพลงที่อินโทรเงียบ ๆ แล้วค่อยเพิ่มเสียงเครื่องสาย เพราะมีความรู้สึกเหมือนเรื่องกำลังชวนให้รอฟังอีกนิด ใครมีเพลงในหัวตอนอ่านมาแชร์กันได้เลย" },
  ];
  return posts.map((post, index) => ({
    ...post,
    id: `sample-${index}`,
    views: [312, 185, 241, 156, 103, 91, 84, 72][index],
    likes: [26, 17, 22, 13, 9, 11, 7, 5][index],
    createdAt: Date.UTC(2026, 9, 8 - index, 12, 30),
  }));
}

const sampleReplies: Omit<StoryDiscussionReply, "id" | "createdAt">[] = [
  { postId: "sample-0", author: "พลอยอ่านบนรถไฟ", body: "เราโล่งใจนิดหนึ่งค่ะ ตอนแรกนึกว่าจะหลบคำถามเหมือนเดิม พออีกฝ่ายยอมฟังจนจบก็รู้สึกว่าอย่างน้อยคราวนี้เขาได้คุยกันจริง ๆ" },
  { postId: "sample-0", author: "ชาปลายฝน", body: "จริงครับ ตอนอ่านรอบแรกผมมัวแต่รอฉากเฉลย กลับมาอ่านอีกรอบถึงสังเกตว่าเขาเงียบรอให้อีกฝ่ายพูดจบจริง ๆ" },
  { postId: "sample-3", author: "ใบแปะก๊วย", body: "ขอบคุณที่บอกว่าช่วงแรกค่อยเป็นค่อยไปค่ะ เพิ่งอ่านตอนแรกแล้วคิดว่าอาจจะวางไว้ก่อน งั้นจะลองอ่านต่ออีกสองตอน" },
];

export const sampleStoryDiscussionReplies: StoryDiscussionReply[] = sampleReplies.map((reply, index) => ({
  ...reply,
  id: `sample-reply-${index}`,
  likes: [8, 5, 3][index],
  createdAt: Date.UTC(2026, 9, 9, 8 + index),
}));

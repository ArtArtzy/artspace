import { manageFavoriteGenresParam } from "./reader-preferences";

export type NotificationItem = {
  id: string;
  kind: "episode" | "reply" | "badge" | "event" | "feature";
  title: string;
  description: string;
  time: string;
  image?: string;
  href: string;
};

export const notificationsPath = "/notifications";

export const notificationKinds: Record<NotificationItem["kind"], string> = {
  episode: "ตอนใหม่",
  reply: "การตอบกลับ",
  badge: "Badge",
  event: "กิจกรรมชุมชน",
  feature: "ฟีเจอร์",
};

export const notifications: readonly NotificationItem[] = [
  {
    id: "sky-of-tomorrow-21", kind: "episode",
    title: "Sky of Tomorrow อัปเดตตอนที่ 21 แล้ว",
    description: "ตอนที่ 21 — แสงจากความมืด",
    time: "5 นาทีที่แล้ว", image: "/images/book-sky-tomorrow.webp",
    href: `/read/episode?${new URLSearchParams({ title: "Sky of Tomorrow", mode: "novel", episode: "21" })}`,
  },
  {
    id: "clockwork-review-reply", kind: "reply",
    title: "มีการตอบกลับในกระทู้รีวิว The Clockwork Garden",
    description: "เห็นด้วยเลยครับ ตอนอ่านรอบแรกผมจำคำบรรยายได้เพราะภาพสวย พอกลับไปดูถึงรู้ว่าที่จำได้นั่นแหละคือเบาะแส",
    time: "18 นาทีที่แล้ว",
    href: "/community/posts/clockwork-review#community-comment-1-reply-1",
  },
  {
    id: "avid-reader-badge", kind: "badge",
    title: "คุณได้รับ Badge นักอ่านตัวยง",
    description: "ปลดล็อกจากการอ่านนิยายครบ 50 ตอน",
    time: "2 ชั่วโมงที่แล้ว", image: "/images/badges/avid-reader-cute-v2.webp",
    href: `/profile/badges?${new URLSearchParams({ badge: "นักอ่านตัวยง" })}#badge-details`,
  },
  {
    id: "short-story-contest", kind: "event",
    title: "การประกวดเรื่องสั้น «ฤดูที่ลมเปลี่ยน» สิ้นสุดแล้ว",
    description: "ย้อนดูรายละเอียดการประกวดเรื่องสั้นของชุมชน ARN SPACE",
    time: "วันนี้",
    href: "/community/events/short-story-contest",
  },
  {
    id: "favorite-genres", kind: "feature",
    title: "จัดการแนวที่ชอบได้จากโปรไฟล์",
    description: "เลือกแนวที่สนใจเพื่อปรับเรื่องแนะนำบนหน้าแรกของคุณ",
    time: "เมื่อวาน",
    href: `/profile?${manageFavoriteGenresParam}#profile-genres-title`,
  },
];


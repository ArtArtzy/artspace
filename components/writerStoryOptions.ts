import { faBookOpen, faBookmark, faCommentDots, faPaintbrush } from "@fortawesome/free-solid-svg-icons";

export const writerStoryTypes = [
  { id: "novel", title: "นิยาย", icon: faBookOpen },
  { id: "fanfic", title: "แฟนฟิค", icon: faBookmark },
  { id: "cartoon", title: "การ์ตูน", icon: faPaintbrush },
] as const;

export const writerStoryFormats = [
  { id: "prose", title: "แบบปกติ", description: "เล่าด้วยข้อความบรรยายและบทสนทนา", icon: faBookOpen },
  { id: "chat", title: "แบบแชท", description: "เล่าผ่านข้อความในหน้าต่างแชท", icon: faCommentDots },
] as const;

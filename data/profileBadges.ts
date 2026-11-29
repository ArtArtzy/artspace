import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faAward, faBookOpen, faCalendarDays, faCompass, faCrown, faFeatherPointed, faFire,
  faGem, faGlobe, faHeart, faMessage, faMoon, faPen, faStar, faUsers,
} from "@fortawesome/free-solid-svg-icons";

export type ProfileBadge = {
  name: string;
  category: 'การอ่าน' | 'การรีวิว' | 'การสะสม' | 'ชุมชน';
  earned: boolean;
  image?: string;
  icon: IconDefinition;
  accent: 'gold' | 'pink' | 'violet' | 'green' | 'blue' | 'muted';
  description: string;
  requirement: string;
  current: number;
  total: number;
  unit: string;
  date?: string;
};

export const profileBadges: ProfileBadge[] = [
  { name: 'นักวิจารณ์ดาวรุ่ง', category: 'การรีวิว', earned: true, image: '/images/badges/rising-reviewer-cute-v2.webp', icon: faStar, accent: 'gold', description: 'ทุกความคิดเห็นมีคุณค่า รีวิวของคุณอาจเป็นจุดเริ่มต้นให้ใครอีกคนค้นพบเรื่องโปรดเรื่องใหม่', requirement: 'เขียนรีวิวครบ', current: 12, total: 10, unit: 'เรื่อง', date: '12 ต.ค. 2026' },
  { name: 'นักอ่านตัวยง', category: 'การอ่าน', earned: true, image: '/images/badges/avid-reader-cute-v2.webp', icon: faBookOpen, accent: 'pink', description: 'หนึ่งหน้ากระดาษ หนึ่งการเดินทาง คุณอ่านนิยายอย่างต่อเนื่องและเก็บเกี่ยวโลกใหม่ผ่านตัวอักษร', requirement: 'อ่านนิยายครบ', current: 50, total: 50, unit: 'ตอน', date: '3 ต.ค. 2026' },
  { name: 'Y are U so CUTE', category: 'ชุมชน', earned: true, image: '/images/badges/cute-reader-cute-v2.webp', icon: faHeart, accent: 'violet', description: 'ทุกหัวใจที่คุณมอบให้ คือกำลังใจที่ช่วยให้เรื่องราวยังคงเดินหน้าต่อไป', requirement: 'กดหัวใจให้เรื่องที่ชอบครบ', current: 10, total: 10, unit: 'เรื่อง', date: '28 ก.ย. 2026' },
  { name: 'นักสะสมเรื่องโปรด', category: 'การสะสม', earned: false, image: '/images/badges/favorite-collector-cute-v2.webp', icon: faHeart, accent: 'muted', description: 'ชั้นหนังสือของคุณกำลังกลายเป็นบ้านหลังเล็ก ๆ ของตัวละครและเรื่องราวที่คุณรัก', requirement: 'เพิ่มเรื่องลงรายการเรื่องโปรดครบ', current: 12, total: 20, unit: 'เรื่อง' },
  { name: 'นักอ่านทุกแนว', category: 'การอ่าน', earned: false, image: '/images/badges/all-genres-cute-v2.webp', icon: faGlobe, accent: 'muted', description: 'จากดินแดนเวทมนตร์สู่คดีปริศนา คุณพร้อมเปิดประตูสู่เรื่องราวทุกรูปแบบ', requirement: 'อ่านเรื่องจากหมวดหมู่ที่แตกต่างกันครบ', current: 6, total: 10, unit: 'แนว' },
  { name: 'นักวิจารณ์คุณภาพ', category: 'การรีวิว', earned: false, image: '/images/badges/quality-reviewer-cute-v2.webp', icon: faCrown, accent: 'muted', description: 'รีวิวที่ตั้งใจเขียนช่วยให้ผู้อ่านคนอื่นมองเห็นคุณค่าของเรื่องราวในมุมใหม่', requirement: 'มีรีวิวที่ได้รับการกดว่า “มีประโยชน์” ครบ', current: 4, total: 10, unit: 'รีวิว' },
  { name: 'นักรีวิวสม่ำเสมอ', category: 'การรีวิว', earned: true, icon: faPen, accent: 'green', description: 'คุณแบ่งปันความประทับใจให้ชุมชนอย่างต่อเนื่อง', requirement: 'เขียนรีวิวต่อเนื่องครบ', current: 5, total: 5, unit: 'สัปดาห์', date: '20 ก.ย. 2026' },
  { name: 'นักอ่านข้ามคืน', category: 'การอ่าน', earned: true, icon: faMoon, accent: 'blue', description: 'ค่ำคืนแสนสงบกลายเป็นช่วงเวลาโปรดของการอ่าน', requirement: 'อ่านนิยายในช่วงกลางคืนครบ', current: 7, total: 7, unit: 'วัน', date: '18 ก.ย. 2026' },
  { name: 'เพื่อนนักเขียน', category: 'ชุมชน', earned: true, icon: faUsers, accent: 'pink', description: 'การติดตามและพูดคุยของคุณช่วยให้ชุมชนนักอ่านอบอุ่นขึ้น', requirement: 'ติดตามนักเขียนครบ', current: 10, total: 10, unit: 'คน', date: '15 ก.ย. 2026' },
  { name: 'นักวิจารณ์ดาวเด่น', category: 'การรีวิว', earned: false, icon: faStar, accent: 'gold', description: 'ทุกมุมมองช่วยเปิดหน้าต่างบานใหม่ให้ผู้อ่าน', requirement: 'เขียนรีวิวครบ', current: 7, total: 20, unit: 'เรื่อง' },
  { name: 'นักอ่านต่อเนื่อง', category: 'การอ่าน', earned: false, icon: faFire, accent: 'pink', description: 'รักษาจังหวะการอ่านให้เป็นส่วนหนึ่งของทุกวัน', requirement: 'อ่านต่อเนื่องครบ', current: 12, total: 30, unit: 'วัน' },
  { name: 'นักสะสมปกสวย', category: 'การสะสม', earned: false, icon: faGem, accent: 'violet', description: 'เก็บเรื่องราวที่ชอบไว้ในชั้นหนังสือส่วนตัว', requirement: 'บันทึกเรื่องโปรดครบ', current: 8, total: 25, unit: 'เรื่อง' },
  { name: 'นักสำรวจโลกนิยาย', category: 'การอ่าน', earned: false, icon: faCompass, accent: 'blue', description: 'ออกเดินทางไปยังโลกหลากหลายผ่านเรื่องเล่า', requirement: 'อ่านนิยายต่างหมวดครบ', current: 4, total: 12, unit: 'แนว' },
  { name: 'นักส่งต่อเรื่องราว', category: 'ชุมชน', earned: false, icon: faUsers, accent: 'green', description: 'แบ่งปันเรื่องที่ชอบให้เพื่อนนักอ่านได้ค้นพบ', requirement: 'แนะนำเรื่องให้เพื่อนครบ', current: 3, total: 10, unit: 'ครั้ง' },
  { name: 'ผู้พิทักษ์ชั้นหนังสือ', category: 'การสะสม', earned: false, icon: faBookOpen, accent: 'gold', description: 'จัดระเบียบเรื่องโปรดให้ค้นพบได้ง่าย', requirement: 'สร้างชั้นหนังสือครบ', current: 2, total: 6, unit: 'ชั้น' },
  { name: 'นักอ่านเช้าวันใหม่', category: 'การอ่าน', earned: false, icon: faCalendarDays, accent: 'green', description: 'เริ่มต้นวันด้วยเรื่องราวดี ๆ สักตอน', requirement: 'อ่านนิยายยามเช้าครบ', current: 3, total: 10, unit: 'วัน' },
  { name: 'นักเล่าเรื่องยอดนิยม', category: 'การรีวิว', earned: false, icon: faMessage, accent: 'blue', description: 'ข้อความรีวิวของคุณช่วยให้เรื่องโปรดเป็นที่รู้จัก', requirement: 'รีวิวได้รับการตอบกลับครบ', current: 2, total: 15, unit: 'ครั้ง' },
  { name: 'นักอ่านใจดี', category: 'ชุมชน', earned: false, icon: faHeart, accent: 'pink', description: 'ส่งกำลังใจให้ผลงานและนักเขียนในชุมชน', requirement: 'ส่งหัวใจให้ผลงานครบ', current: 6, total: 20, unit: 'เรื่อง' },
  { name: 'ผู้ค้นพบเรื่องใหม่', category: 'การอ่าน', earned: false, icon: faCompass, accent: 'violet', description: 'เปิดโอกาสให้เรื่องราวใหม่ ๆ เข้ามาเป็นเรื่องโปรด', requirement: 'อ่านเรื่องที่เพิ่งเผยแพร่ครบ', current: 4, total: 12, unit: 'เรื่อง' },
  { name: 'นักเขียนในดวงใจ', category: 'ชุมชน', earned: false, icon: faFeatherPointed, accent: 'gold', description: 'ติดตามผลงานของนักเขียนที่คุณชื่นชอบ', requirement: 'ติดตามผลงานครบ', current: 5, total: 15, unit: 'เรื่อง' },
  { name: 'นักรีวิวชวนอ่าน', category: 'การรีวิว', earned: false, icon: faPen, accent: 'green', description: 'บอกเล่าความรู้สึกที่ทำให้คนอื่นอยากเปิดอ่าน', requirement: 'รีวิวมีผู้อ่านครบ', current: 3, total: 10, unit: 'รีวิว' },
  { name: 'นักเก็บช่วงเวลา', category: 'การสะสม', earned: false, icon: faCalendarDays, accent: 'blue', description: 'บันทึกเรื่องราวสำคัญไว้กลับมาอ่านอีกครั้ง', requirement: 'เพิ่มเรื่องลงรายการอ่านภายหลังครบ', current: 5, total: 20, unit: 'เรื่อง' },
  { name: 'นักอ่านโลกกว้าง', category: 'การอ่าน', earned: false, icon: faGlobe, accent: 'violet', description: 'เดินทางไปกับเรื่องเล่าจากหลากหลายโลก', requirement: 'อ่านนิยายต่างประเทศครบ', current: 2, total: 8, unit: 'เรื่อง' },
  { name: 'แรงบันดาลใจของชุมชน', category: 'ชุมชน', earned: false, icon: faAward, accent: 'gold', description: 'เป็นส่วนหนึ่งที่ทำให้ชุมชนนักอ่านมีชีวิตชีวา', requirement: 'ร่วมกิจกรรมชุมชนครบ', current: 1, total: 5, unit: 'กิจกรรม' },
  { name: 'นักสะสมตัวยง', category: 'การสะสม', earned: false, icon: faCrown, accent: 'pink', description: 'ขยายชั้นหนังสือด้วยเรื่องที่อยากเก็บไว้ใกล้ตัว', requirement: 'เก็บเรื่องโปรดครบ', current: 12, total: 30, unit: 'เรื่อง' },
];

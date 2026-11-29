import type { Metadata } from "next";
import InformationPage, { InformationLink } from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "เกี่ยวกับ ARN SPACE | ARN SPACE",
  description: "รู้จักพื้นที่สำหรับอ่านนิยาย แฟนฟิค และการ์ตูน เริ่มเขียนเรื่องของคุณ และพบเพื่อนที่ชอบเรื่องเดียวกัน",
};

const waysToExplore = [
  {
    id: "read",
    title: "หาเรื่องถัดไปที่อยากอ่าน",
    paragraphs: ["สำรวจนิยาย แฟนฟิค และการ์ตูนตามแนวที่ชอบ จะลองอ่านเรื่องที่เพิ่งอัปเดตหรือเลือกเรื่องจบแล้วไว้อ่านยาว ๆ ก็ได้ หากเจอเรื่องที่อยากกลับมาอ่านต่อ ให้เก็บไว้ในชั้นหนังสือของคุณ"],
    actions: <InformationLink href="/read">สำรวจเรื่องอ่าน</InformationLink>,
  },
  {
    id: "write",
    title: "เริ่มต้นเรื่องของคุณ",
    paragraphs: ["ตั้งชื่อเรื่อง เลือกนามปากกา และเก็บไอเดียแรกไว้ใน Writer Studio เมื่อมีหลายเรื่องในมือ คุณกลับมาดูความคืบหน้าของแต่ละเรื่องได้จากหน้าเรื่องของฉัน"],
    actions: <InformationLink href="/write">ไปที่ Writer Studio</InformationLink>,
  },
  {
    id: "community",
    title: "คุยกับคนที่อ่านเรื่องเดียวกัน",
    paragraphs: ["แวะห้องชุมชนเพื่อชวนคุยหลังอ่านจบ ขอคำแนะนำเรื่องถัดไป หรือดูกิจกรรมที่เปิดให้ผู้อ่านและนักเขียนได้มาทำอะไรด้วยกัน"],
    actions: <InformationLink href="/community">ไปที่ชุมชน</InformationLink>,
  },
];

export default function AboutPage() {
  return (
    <InformationPage
      title="เกี่ยวกับ ARN SPACE"
      description="ARN SPACE คือพื้นที่สำหรับคนที่ชอบเรื่องเล่า ตั้งแต่คนที่หาอะไรอ่านก่อนนอน ไปจนถึงคนที่อยากลองเขียนเรื่องแรกและพบผู้อ่านที่สนใจเรื่องแบบเดียวกัน"
      actions={<InformationLink href="/vision">รู้จักวิสัยทัศน์ของเรา</InformationLink>}
      sections={waysToExplore}
    />
  );
}

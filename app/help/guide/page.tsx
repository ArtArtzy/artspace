import type { Metadata } from "next";
import InformationPage, { InformationLink } from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "คู่มือการใช้งานสำหรับนักเขียน | ARN SPACE",
  description: "เริ่มใช้ Writer Studio ตั้งแต่สร้างเรื่อง เลือกนามปากกา ไปจนถึงจัดการผลงานและดูตารางเผยแพร่",
};

const steps = [
  {
    id: "create",
    title: "สร้างเรื่องและเลือกนามปากกา",
    paragraphs: ["เข้า Writer Studio แล้วเลือกสร้างนิยายใหม่ เลือกว่าจะเล่าแบบบรรยายหรือแบบแชท จากนั้นตั้งชื่อเรื่องและเลือกนามปากกาที่ต้องการใช้ คุณเพิ่มนามปากกาใหม่ได้จากหน้าสร้างเรื่อง"],
    actions: <InformationLink href="/write/new">สร้างนิยายใหม่</InformationLink>,
  },
  {
    id: "story-details",
    title: "เตรียมข้อมูลให้ผู้อ่านรู้จักเรื่อง",
    paragraphs: ["ใช้คำโปรยบอกว่าเรื่องเริ่มจากอะไรและตัวละครหลักต้องเผชิญกับอะไร เลือกหมวดและแท็กตามเนื้อหาจริง แล้วใส่ภาพปกที่คุณมีสิทธิ์ใช้ แท็กช่วยให้ผู้อ่านที่สนใจแนวเดียวกันรู้ว่าเรื่องนี้เหมาะกับเขาหรือไม่"],
    actions: <InformationLink href="/rules">อ่านกฎสำหรับนักเขียน</InformationLink>,
  },
  {
    id: "manage",
    title: "กลับมาดูผลงานและวางแผนตอนถัดไป",
    paragraphs: ["หลังสร้างเรื่อง ให้เปิด “เรื่องของฉัน” เพื่อเช็กสถานะงานแต่ละเรื่อง หากมีหลายตอนที่กำลังเตรียมไว้ ใช้หน้า “ตารางเผยแพร่” เพื่อดูคิวที่วางไว้และช่วงเวลาของแต่ละตอน"],
    actions: <InformationLink href="/write/projects">เปิดเรื่องของฉัน</InformationLink>,
  },
];

export default function GuidePage() {
  return (
    <InformationPage
      title="คู่มือการใช้งานสำหรับนักเขียน"
      description="เริ่มจากการสร้างเรื่องแรกใน Writer Studio แล้วใช้เมนูเรื่องของฉันและตารางเผยแพร่เพื่อจัดการงานเขียนต่อ"
      actions={<><InformationLink href="/write">ไปที่ Writer Studio</InformationLink><InformationLink href="/write/schedule">ดูตารางเผยแพร่</InformationLink></>}
      sections={steps}
    />
  );
}

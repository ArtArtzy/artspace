import type { Metadata } from "next";
import InformationPage, { InformationLink } from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "ศูนย์ช่วยเหลือ | ARN SPACE",
  description: "คำตอบเรื่องการเข้าสู่ระบบ ชั้นหนังสือ งานเขียน และการแจ้งปัญหาใน ARN SPACE",
};

const questions = [
  {
    id: "account",
    title: "ลืมรหัสผ่าน ต้องทำอย่างไร?",
    paragraphs: ["ติดต่อทีมงานพร้อมอีเมลที่ใช้สมัครบัญชี ARN และแจ้งว่าคุณเข้าใช้งานจากหน้าไหน หากมีข้อความผิดพลาดให้แนบภาพหน้าจอที่ปิดข้อมูลส่วนตัวแล้ว ทีมงานจะใช้รายละเอียดนี้ประกอบการตรวจสอบบัญชี"],
    actions: <InformationLink href="/contact#email">ติดต่อเรื่องบัญชี</InformationLink>,
  },
  {
    id: "bookshelf",
    title: "เรื่องที่บันทึกไว้เปิดจากตรงไหน?",
    paragraphs: ["เมื่อเจอเรื่องที่อยากเก็บไว้ ให้กดเพิ่มเข้าชั้นหนังสือจากหน้าเรื่อง จากนั้นเปิดเมนูโปรไฟล์แล้วเลือก “ชั้นหนังสือของฉัน” เพื่อดูรายการที่บันทึกไว้"],
    actions: <InformationLink href="/read?bookshelf=all">เปิดชั้นหนังสือ</InformationLink>,
  },
  {
    id: "projects",
    title: "สร้างเรื่องแล้ว กลับไปดูได้ที่ไหน?",
    paragraphs: ["ใน Writer Studio ให้เลือก “เรื่องของฉัน” เพื่อดูรายการผลงานและสถานะของแต่ละเรื่อง หากเพิ่งสร้างเรื่องจากเบราว์เซอร์เครื่องหนึ่ง ให้กลับไปเปิดด้วยเบราว์เซอร์เดิมที่ใช้บันทึก"],
    actions: <InformationLink href="/write/projects">ไปหน้าเรื่องของฉัน</InformationLink>,
  },
  {
    id: "reports",
    title: "พบเนื้อหาที่ไม่เหมาะสมหรือสงสัยว่าละเมิดสิทธิ์ ควรแจ้งอย่างไร?",
    paragraphs: ["ส่งลิงก์ของเรื่อง ตอน หรือโพสต์ที่เกี่ยวข้องผ่านช่องทางติดต่อ พร้อมอธิบายว่าพบปัญหาตรงไหน หากเป็นเรื่องสิทธิในผลงาน ให้แนบลิงก์ต้นฉบับหรือหลักฐานที่แสดงความเกี่ยวข้องกับผลงานนั้นด้วย"],
    actions: <InformationLink href="/contact">ดูวิธีแจ้งปัญหา</InformationLink>,
  },
];

export default function HelpPage() {
  return (
    <InformationPage
      title="ศูนย์ช่วยเหลือ"
      description="หาคำตอบเกี่ยวกับบัญชี ชั้นหนังสือ และ Writer Studio หรือดูว่าควรส่งข้อมูลอะไรเมื่อต้องการแจ้งปัญหา"
      actions={
        <>
          <InformationLink href="/help/guide">อ่านคู่มือนักเขียน</InformationLink>
          <InformationLink href="/contact">ติดต่อทีมงาน</InformationLink>
        </>
      }
      sections={questions}
    />
  );
}

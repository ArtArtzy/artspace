import type { Metadata } from "next";
import InformationPage, { InformationLink } from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "ติดต่อเรา | ARN SPACE",
  description: "ติดต่อทีม ARN เรื่องบัญชี การใช้งาน Writer Studio หรือปัญหาเกี่ยวกับเนื้อหา",
};

const sections = [
  {
    id: "email",
    title: "อีเมลทีมงาน ARN",
    paragraphs: ["เหมาะสำหรับเรื่องที่ต้องแนบลิงก์ รูปหน้าจอ หรือหลักฐานเกี่ยวกับผลงาน ระบุ “ARN SPACE” พร้อมหัวข้อที่ต้องการสอบถามในชื่ออีเมล"],
    actions: <InformationLink href="mailto:contact@arnbook.com?subject=ARN%20SPACE">contact@arnbook.com</InformationLink>,
  },
  {
    id: "line",
    title: "LINE Official Account",
    paragraphs: ["สอบถามการใช้งานทั่วไปผ่าน LINE ของ ARN BOOK เวลาทำการวันจันทร์ถึงศุกร์ 09.00–18.00 น. ยกเว้นวันหยุดนักขัตฤกษ์"],
    actions: <InformationLink href="https://line.me/R/ti/p/%40arnbook">เปิด LINE @arnbook</InformationLink>,
  },
  {
    id: "report-details",
    title: "ข้อมูลที่ช่วยให้ตรวจสอบได้เร็วขึ้น",
    paragraphs: ["กรุณาเก็บรหัสผ่าน รหัส OTP และข้อมูลบัตรไว้กับคุณเสมอ"],
    items: [
      "บอกหน้าที่พบปัญหาและสิ่งที่กดก่อนเกิดปัญหา พร้อมแนบลิงก์ถ้าเปิดหน้าเดิมได้",
      "แจ้งวันเวลาโดยประมาณ อุปกรณ์ และเบราว์เซอร์ที่ใช้ หากมีข้อความผิดพลาดให้แนบภาพหน้าจอที่ปิดข้อมูลส่วนตัวแล้ว",
      "กรณีแจ้งเรื่องลิขสิทธิ์ ให้ส่งลิงก์ต้นฉบับและลิงก์ส่วนที่ต้องการให้ตรวจสอบ",
    ],
  },
];

export default function ContactPage() {
  return (
    <InformationPage
      title="ติดต่อเรา"
      description="หากเข้าใช้งานบัญชีไม่ได้ พบปัญหาในการอ่านหรือเขียน หรือมีเรื่องเกี่ยวกับผลงานที่ต้องการให้ตรวจสอบ คุณติดต่อทีมงานได้ผ่านช่องทางของ ARN BOOK"
      actions={<InformationLink href="/help">กลับไปศูนย์ช่วยเหลือ</InformationLink>}
      sections={sections}
    />
  );
}

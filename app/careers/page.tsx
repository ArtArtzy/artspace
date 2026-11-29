import type { Metadata } from "next";
import InformationPage, { InformationLink } from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "ร่วมงานกับเรา | ARN SPACE",
  description: "รู้จักงานเบื้องหลัง ARN SPACE และช่องทางสอบถามโอกาสร่วมงานกับทีม",
};

const sections = [
  {
    id: "product",
    title: "ผลิตภัณฑ์และเทคโนโลยี",
    paragraphs: ["ออกแบบและพัฒนาประสบการณ์ตั้งแต่ค้นหาเรื่องอ่านไปจนถึงจัดการงานเขียน ให้ขั้นตอนที่ทำบ่อยใช้งานได้ง่าย"],
  },
  {
    id: "content",
    title: "เนื้อหาและนักเขียน",
    paragraphs: ["ทำความเข้าใจว่านักเขียนต้องการอะไรในแต่ละช่วงของการทำงาน และช่วยให้ผู้อ่านได้รู้จักผลงานที่หลากหลายขึ้น"],
  },
  {
    id: "community",
    title: "ชุมชนและกิจกรรม",
    paragraphs: ["ดูแลบทสนทนาในชุมชนและคิดกิจกรรมที่ให้ผู้อ่านกับนักเขียนได้พบกันผ่านความสนใจที่มีร่วมกัน"],
  },
  {
    id: "opportunities",
    title: "สอบถามโอกาสร่วมงาน",
    paragraphs: ["หากสนใจร่วมงานกับ ARN SPACE ส่งข้อความหัวข้อ “ร่วมงานกับ ARN SPACE” พร้อมแนะนำตัวสั้น ๆ ระบุด้านที่สนใจ และแนบลิงก์ผลงานที่เกี่ยวข้องถ้ามี"],
    actions: <InformationLink href="/contact#email">ดูช่องทางติดต่อทีมงาน</InformationLink>,
  },
];

export default function CareersPage() {
  return (
    <InformationPage
      title="ร่วมงานกับเรา"
      description="การทำให้คนเจอเรื่องที่อยากอ่านและให้นักเขียนมีพื้นที่เล่าเรื่อง ต้องอาศัยคนที่เข้าใจทั้งงานสร้างสรรค์และประสบการณ์ของคนใช้เว็บ"
      sections={sections}
    />
  );
}

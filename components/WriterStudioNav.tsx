import { faCalendarDays, faChartSimple, faComment, faFolderOpen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import styles from "./WriterStudioShell.module.css";

const sections = [
  { id: "projects", label: "เรื่องของฉัน", icon: faFolderOpen },
  { id: "insights", label: "ข้อมูลเชิงลึก", icon: faChartSimple },
  { id: "comments", label: "ความคิดเห็น", icon: faComment },
  { id: "schedule", label: "ตารางเผยแพร่", icon: faCalendarDays },
] as const;

export default function WriterStudioNav({ active }: { active?: (typeof sections)[number]["id"] }) {
  return (
    <nav aria-label="เมนูนักเขียน">
      {sections.map(({ id, label, icon }) => (
        <Link
          aria-current={id === active ? "page" : undefined}
          className={`${styles.navItem} ${id === active ? styles.activeNav : ""}`}
          href={`/write/${id}`}
          key={id}
        >
          <FontAwesomeIcon aria-hidden="true" icon={icon} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

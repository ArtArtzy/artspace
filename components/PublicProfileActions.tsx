import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import ProfileFollow from "@/components/ProfileFollow";
import ProfileShare from "@/components/ProfileShare";
import styles from "./ReaderProfile.module.css";

export default function PublicProfileActions({ name, path, messageHref, readerId }: {
  name: string;
  path: string;
  messageHref: string;
  readerId?: string;
}) {
  return (
    <div className={styles.actions}>
      <ProfileFollow key={readerId ?? name} name={name} path={path} readerId={readerId} />
      <Link aria-label={`ส่งข้อความถึง ${name}`} className="ds-button-secondary whitespace-nowrap" href={messageHref}>
        <FontAwesomeIcon aria-hidden="true" icon={faEnvelope} /> ส่งข้อความ
      </Link>
      <ProfileShare key={path} name={name} path={path} />
    </div>
  );
}

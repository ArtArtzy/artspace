import { faEnvelope, faFeatherPointed } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import PenNameCard, { type PenNameStat } from "@/components/PenNameCard";
import ProfileFollow from "@/components/ProfileFollow";

type PublicPenName = {
  id: string;
  name: string;
  avatar: string;
  stats: PenNameStat[];
  href?: string;
  messageHref: string;
};

export default function PublicPenNames({ id, path, penNames }: {
  id: string;
  path: string;
  penNames: PublicPenName[];
}) {
  const titleId = `${id}-title`;

  return (
    <section aria-labelledby={titleId} className="ds-card scroll-mt-36 space-y-ds-3 p-ds-4 xl:scroll-mt-24" id={id}>
      <h2 className="flex scroll-mt-6 items-center gap-ds-2 text-ds-h3" id={titleId}>
        <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faFeatherPointed} /> นามปากกา
      </h2>
      {penNames.length ? (
        <ul className={`grid gap-ds-3 md:grid-cols-2 ${penNames.length >= 3 ? "xl:grid-cols-3" : ""}`}>
          {penNames.map(penName => (
            <PenNameCard
              avatar={penName.avatar}
              footer={(
                <div className="flex flex-wrap gap-ds-2 [&>*]:flex-1">
                  <ProfileFollow name={penName.name} path={`${path}#${titleId}`} penName />
                  <Link
                    aria-label={`ส่งข้อความถึง ${penName.name}`}
                    className="ds-button-secondary inline-flex min-h-11 items-center justify-center gap-ds-2 whitespace-nowrap px-ds-3 text-ds-body-sm"
                    href={penName.messageHref}
                  >
                    <FontAwesomeIcon aria-hidden="true" icon={faEnvelope} /> ส่งข้อความ
                  </Link>
                </div>
              )}
              href={penName.href}
              key={penName.id}
              name={penName.name}
              stats={penName.stats}
            />
          ))}
        </ul>
      ) : <p className="text-ds-body-sm text-arn-muted">ยังไม่มีนามปากกา</p>}
    </section>
  );
}

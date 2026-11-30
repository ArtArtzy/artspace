import { faFacebookF, faInstagram, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faArrowUpRightFromSquare, faCalendarDays, faEnvelope, faIdCard, faUsers } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import PublicPenNames from "@/components/PublicPenNames";
import PublicProfileActions from "@/components/PublicProfileActions";
import PublicProfileBadges from "@/components/PublicProfileBadges";
import profileStyles from "@/components/ReaderProfile.module.css";
import WriterPortfolioWorks from "@/components/WriterPortfolioWorks";
import { messagesHref } from "@/data/reader-messages";
import { profileBadges } from "@/data/profileBadges";
import { getWriterDirectory, getWriterPortfolio, portfolioNumber } from "@/data/writerPortfolio";

type WriterProfilePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pen?: string | string[] }>;
};

const memberDateFormat = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", { dateStyle: "long", timeZone: "UTC" });
const socialPlatforms = {
  facebook: { label: "Facebook", icon: faFacebookF },
  instagram: { label: "Instagram", icon: faInstagram },
  email: { label: "อีเมล", icon: faEnvelope },
  x: { label: "X", icon: faXTwitter },
};

export default async function WriterProfilePage({ params, searchParams }: WriterProfilePageProps) {
  const [{ slug }, { pen }] = await Promise.all([params, searchParams]);
  const portfolio = getWriterPortfolio(slug);
  if (!portfolio) notFound();

  const { readerAccount, memberSince, socialLinks, penNames, works } = portfolio;
  const path = "/writers/" + encodeURIComponent(readerAccount.slug);
  const selectedPen = penNames.find(item => item.slug === pen);
  const visibleWorks = selectedPen ? works.filter(work => work.penSlug === selectedPen.slug) : works;
  const penPath = (penSlug: string) => penNames.length > 1 ? `${path}?pen=${encodeURIComponent(penSlug)}#writer-works` : "#writer-works";
  const earnedBadges = profileBadges.filter(badge => readerAccount.earnedBadges.includes(badge.name));
  const writerDirectory = getWriterDirectory();
  const followedWriters = readerAccount.followingPens.flatMap(name => {
    const writer = writerDirectory.find(entry => entry.name === name);
    return writer ? [writer] : [];
  });
  const [opening, ...paragraphs] = readerAccount.bio.split("\n\n");
  const bioImage = readerAccount.bioImage;

  return (
    <div className="ds-page-shell min-h-screen" data-home-page>
      <CompactPageHeader backHref="/writers" backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="โปรไฟล์ผู้อ่าน" title={readerAccount.name} />
      <main aria-labelledby="writer-name" className="mx-auto max-w-[1400px] space-y-ds-4 px-ds-4 pb-ds-12 pt-ds-4 md:px-ds-6 md:pt-ds-6">
        <section aria-labelledby="writer-name" className={`ds-card ${profileStyles.hero}`}>
          <div className={profileStyles.cover}>
            <Image alt="" className="object-cover" fill preload sizes="(max-width: 1400px) 100vw, 1400px" src="/images/reader-welcome-bg.webp" />
            <div className={profileStyles.coverShade} />
          </div>
          <div className={profileStyles.profileInfo}>
            <Image alt="" className={profileStyles.avatar} height={132} src={readerAccount.image} width={132} />
            <div className={profileStyles.bio}>
              <h1 className="text-ds-h2" id="writer-name">{readerAccount.name}</h1>
              <p className="mt-ds-1 text-ds-body-sm text-arn-subtle">@{readerAccount.slug}</p>
              {memberSince && (
                <p className="mt-ds-2 flex items-center gap-ds-2 text-ds-meta text-arn-subtle">
                  <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0" icon={faCalendarDays} />
                  <span>เป็นสมาชิกตั้งแต่ <time dateTime={memberSince}>{memberDateFormat.format(new Date(memberSince))}</time></span>
                </p>
              )}
            </div>
            <PublicProfileActions messageHref={`${messagesHref}?${new URLSearchParams({ writer: readerAccount.slug })}`} name={readerAccount.name} path={path} />
          </div>
        </section>

        <div className="grid items-start gap-ds-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
          <div className="grid min-w-0 gap-ds-4">
            <PublicPenNames
              id="writer-pen-names"
              path={path}
              penNames={penNames.map(penName => ({
                avatar: penName.image,
                href: penPath(penName.slug),
                id: penName.slug,
                messageHref: `${messagesHref}?${new URLSearchParams({ writer: readerAccount.slug, pen: penName.slug })}`,
                name: penName.name,
                stats: [
                  { label: "งานเขียน", value: portfolioNumber.format(penName.workCount) },
                  { label: "ยอดวิว", value: portfolioNumber.format(penName.views) },
                  { label: "ยอดอ่าน", value: portfolioNumber.format(penName.reads) },
                  { label: "ผู้ติดตาม", value: penName.followers ?? "—", title: penName.followers ? undefined : "ยังไม่มีข้อมูลผู้ติดตาม" },
                ],
              }))}
            />
            <WriterPortfolioWorks
                accountPath={path}
                key={selectedPen?.slug ?? readerAccount.slug}
                penNames={penNames.map(({ name, slug }) => ({ name, slug }))}
                selectedPen={selectedPen?.slug}
                works={visibleWorks}
            />
          </div>
          <div className="grid min-w-0 gap-ds-4">
            {readerAccount.bio && (
              <section aria-labelledby="writer-bio-title" className="ds-card space-y-ds-2 p-ds-4">
                <h2 className="text-ds-h3" id="writer-bio-title">แนะนำตัว</h2>
                <p className="whitespace-pre-wrap break-words text-ds-body text-arn-muted">{opening}</p>
                {bioImage && <Image alt={bioImage.alt} className="h-auto w-full rounded-ds-md" height={bioImage.height} sizes="(min-width: 1280px) 35vw, 100vw" src={bioImage.src} width={bioImage.width} />}
                {paragraphs.map((paragraph, index) => <p className="whitespace-pre-wrap break-words text-ds-body text-arn-muted" key={index}>{paragraph}</p>)}
              </section>
            )}
            {socialLinks.length > 0 && (
              <section aria-labelledby="writer-contacts-title" className="ds-card space-y-ds-3 p-ds-4">
                <h2 className="flex items-center gap-ds-2 text-ds-h3" id="writer-contacts-title"><FontAwesomeIcon aria-hidden="true" className="text-arn-accent-soft" icon={faIdCard} />ช่องทางการติดต่อ</h2>
                <ul className="grid gap-ds-2">
                  {socialLinks.map(({ platform, href }) => {
                    const { icon, label } = socialPlatforms[platform];
                    return (
                      <li key={platform}>
                        <Link className="ds-focus flex min-h-11 items-center gap-ds-2 rounded-ds-md border border-arn-border bg-arn-surface px-ds-3 py-ds-2 hover:border-arn-border-strong" href={href} prefetch={false} rel={platform === "email" ? undefined : "noopener noreferrer"} target={platform === "email" ? undefined : "_blank"}>
                          <FontAwesomeIcon aria-hidden="true" className="w-4 shrink-0 text-arn-accent-soft" icon={icon} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-ds-body-sm font-medium">{label}</span>
                            <span className="block break-all text-ds-meta text-arn-muted">{href.replace(/^(mailto:|https?:\/\/)/, "")}</span>
                          </span>
                          <FontAwesomeIcon aria-hidden="true" className="h-3 w-3 shrink-0 text-arn-muted" icon={faArrowUpRightFromSquare} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
            {earnedBadges.length > 0 && <PublicProfileBadges badges={earnedBadges} />}
            {followedWriters.length > 0 && (
              <section aria-labelledby="writer-following-title" className="ds-card space-y-ds-3 p-ds-4">
                <h2 className="flex items-center gap-ds-2 text-ds-h3" id="writer-following-title"><FontAwesomeIcon aria-hidden="true" className="h-4 w-4 text-arn-accent-soft" icon={faUsers} /> นักเขียนที่ติดตาม</h2>
                <ul className={profileStyles.followingGrid}>
                  {followedWriters.map(writer => (
                    <li className="min-w-0" key={writer.name}>
                      <Link className={profileStyles.followingWriter} href={`/writers/${encodeURIComponent(writer.username)}`}>
                        <Image alt="" height={64} src={writer.image} width={64} />
                        <strong>{writer.name}</strong>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
      <Footer responsive />
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { faTwitter } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import UnbuiltPageGuard from "@/components/UnbuiltPageGuard";
import { communityRooms, communitySectionHref } from "@/data/communityRooms";

const aboutGroup = {
  title: "เกี่ยวกับเรา",
  links: ["ARN SPACE", "วิสัยทัศน์", "ร่วมงานกับเรา"],
};

const linkGroups: { title: string; links: string[]; visibility?: string }[] = [
  { ...aboutGroup, visibility: "max-xl:hidden" },
  {
    title: "สำรวจเรื่องอ่าน",
    links: ["นิยาย", "แฟนฟิค", "การ์ตูน"],
  },
  {
    title: "สำหรับนักเขียน",
    links: ["เริ่มต้นเขียน", "กฎและข้อตกลง"],
  },
  {
    title: "ชุมชน",
    links: [communityRooms.general.label, "กิจกรรม"],
  },
  { ...aboutGroup, visibility: "xl:hidden" },
  {
    title: "ช่วยเหลือ",
    links: ["ติดต่อเรา", "นโยบายความเป็นส่วนตัว", "เงื่อนไขการใช้งาน"],
  },
];

const footerHrefs: Record<string, string> = {
  "ARN SPACE": "/about",
  "วิสัยทัศน์": "/vision",
  "ร่วมงานกับเรา": "/careers",
  "นิยาย": "/read",
  "แฟนฟิค": "/read/fanfic",
  "การ์ตูน": "/read/cartoon",
  "เริ่มต้นเขียน": "/write",
  "กฎและข้อตกลง": "/rules",
  [communityRooms.general.label]: communitySectionHref("general"),
  "กิจกรรม": communitySectionHref("events"),
  "ประกาศ": "/community",
  "ติดต่อเรา": "/contact",
  "นโยบายความเป็นส่วนตัว": "/privacy",
  "เงื่อนไขการใช้งาน": "/terms",
};

function CompactSocialIcon({ type }: { type: (typeof socials)[number]["slug"] }) {
  if (type === "x") return <FontAwesomeIcon aria-hidden="true" className="size-4 md:max-xl:size-[22px] xl:hidden" icon={faTwitter} />;

  return (
    <svg aria-hidden="true" className="size-[18px] md:max-xl:size-[25px] xl:hidden" fill="none" viewBox="0 0 24 24">
      {type === "line" && <path d="M20 11.5a8 8 0 0 1-8 8c-1.3 0-2.5-.3-3.6-.9L4 20l1.4-4.4A8 8 0 1 1 20 11.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />}
      {type === "facebook" && <path d="M13.5 21v-8h3l.5-3h-3.5V8c0-1 .5-1.5 1.5-1.5h2V3.3L14.4 3c-2.7 0-4.3 1.6-4.3 4.5V10H7v3h3.1v8Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />}
      {type === "youtube" && <><path d="M4.5 8.2a2 2 0 0 1 1.8-1.7c3.8-.4 7.6-.4 11.4 0a2 2 0 0 1 1.8 1.7 30 30 0 0 1 0 7.6 2 2 0 0 1-1.8 1.7c-3.8.4-7.6.4-11.4 0a2 2 0 0 1-1.8-1.7 30 30 0 0 1 0-7.6Z" stroke="currentColor" strokeWidth="1.7" /><path d="m10.5 9.7 4.5 2.3-4.5 2.3V9.7Z" fill="currentColor" /></>}
    </svg>
  );
}

const socials = [
  { label: "LINE", slug: "line", image: "/images/sc1.svg", href: "https://line.me/R/ti/p/%40arnbook" },
  { label: "X", slug: "x", image: "/images/sc2.svg", href: "https://x.com/arnbook_app" },
  { label: "Facebook", slug: "facebook", image: "/images/sc3.svg", href: "https://www.facebook.com/arnbookapp" },
  { label: "YouTube", slug: "youtube", image: "/images/sc5.svg", href: "https://www.youtube.com/@arnbook_app" },
] as const;

export default function Footer({ responsive = false }: { responsive?: boolean } = {}) {
  const groupIdPrefix = useId();
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  return (
    <UnbuiltPageGuard>
      <footer className="border-t border-arn-border-strong bg-arn-surface text-arn-text">
      <div data-home-footer-grid className="mx-auto grid max-w-[1400px] grid-cols-1 px-ds-3 pb-ds-6 pt-ds-1 md:grid-cols-3 md:gap-x-ds-3 md:gap-y-ds-3 md:pb-ds-2 xl:grid-cols-[166px_repeat(5,minmax(0,1fr))] xl:gap-x-ds-6 xl:gap-y-ds-4 xl:px-ds-2 xl:py-ds-6">
        <div className="-ml-ds-2 flex min-w-0 items-start max-xl:col-span-full xl:ml-0">
          <Image
            alt="ARN SPACE — Read Write Belong"
            className="h-auto w-[200px] max-w-full xl:w-[166px]"
            height={80}
            sizes="(min-width: 1280px) 166px, 200px"
            src="/images/arnspace-logo.webp"
            width={238}
          />
        </div>

        {linkGroups.map((group, index) => {
          const isExpanded = expandedGroup === group.title;
          const groupId = `${groupIdPrefix}-group-${index}`;

          return (
            <div className={`min-w-0 max-md:border-b max-md:border-arn-border ${group.visibility ?? ""}`} key={group.visibility ?? group.title}>
              <h2 className="text-ds-body-sm font-semibold text-arn-text md:max-xl:text-ds-h3 xl:mb-ds-1 xl:text-ds-body xl:font-semibold">
                <span className="max-md:hidden">{group.title}</span>
                <button
                  aria-controls={groupId}
                  aria-expanded={isExpanded}
                  className="flex min-h-[68px] w-full items-center justify-between gap-ds-1 px-ds-1 text-left hover:text-arn-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-arn-accent md:hidden"
                  onClick={() => setExpandedGroup((current) => current === group.title ? null : group.title)}
                  type="button"
                >
                  {group.title}
                  <svg aria-hidden="true" className={`h-4 w-4 shrink-0 text-arn-muted ${isExpanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24">
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                </button>
              </h2>
              <nav aria-label={group.title} className={`max-md:px-ds-1 max-md:pb-ds-3 ${isExpanded ? "" : "max-md:hidden"}`} id={groupId}>
                {group.links.map((link) => (
                  <Link className={`flex min-h-11 items-center text-ds-body-sm text-arn-muted transition hover:text-arn-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-arn-accent md:max-xl:min-h-8 md:max-xl:text-ds-body xl:min-h-0 ${responsive ? "" : "xl:block xl:overflow-hidden xl:text-ellipsis"}`} href={footerHrefs[link]} key={link}>
                    {link}
                  </Link>
                ))}
              </nav>
            </div>
          );
        })}

        <div data-home-footer-social className="col-span-full flex min-w-0 flex-col items-center max-md:pt-ds-8 md:max-xl:border-t md:max-xl:border-arn-border md:max-xl:pt-ds-2">
          <p className="text-ds-caption font-semibold md:hidden">ติดตาม ARN SPACE</p>
          <div className={`flex items-center justify-center max-xl:text-arn-text xl:gap-ds-4 xl:text-white/80 ${responsive ? "flex-wrap" : ""}`}>
            {socials.map((social) => (
              <Link aria-label={social.label} className={`transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-arn-accent max-xl:grid max-xl:h-11 max-xl:w-11 max-xl:place-items-center ${responsive ? "xl:grid xl:place-items-center" : ""}`} href={social.href} key={social.label}>
                <CompactSocialIcon type={social.slug} />
                <Image alt="" className="hidden h-[18px] w-[18px] object-contain transition-transform hover:scale-110 xl:block" height={18} src={social.image} unoptimized width={18} />
              </Link>
            ))}
          </div>
          <p className="mt-ds-2 text-center text-ds-caption text-arn-muted max-md:w-full max-md:border-t max-md:border-arn-border max-md:pt-ds-4 md:max-xl:text-ds-body-sm xl:text-ds-meta xl:text-arn-subtle">© 2026 ARN SPACE. All rights reserved.</p>
        </div>
      </div>
      </footer>
    </UnbuiltPageGuard>
  );
}

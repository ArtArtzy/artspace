import type { ReadModeId } from "@/components/ReadSubMenu";
import { getWriterProfile, writerSlug } from "@/components/writerData";
import type { CategoryBook } from "@/data/categoryBooks";
import { getCatalogBooksByMode, getCatalogDisplayTitle } from "@/data/novelDetails";
import { isAgeRestrictedGenre } from "@/data/reader-preferences";
import { metricValue } from "@/data/storyMetrics";
import { getCatalogBookKey } from "@/data/storyCovers";
import { getWriterAccount, writerAccounts } from "@/data/writerAccounts";

const modes = ["novel", "fanfic", "cartoon"] as const;

export type WriterPortfolioWork = { book: CategoryBook; title: string; mode: ReadModeId; penSlug: string };
export type FollowingWriter = { name: string; image: string; href: string; username: string; workCount: number };

export const portfolioNumber = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const worksByPen = new Map<string, Map<string, WriterPortfolioWork>>();
const legacyPenSlugs = new Map<string, string>();

for (const mode of modes) {
  for (const book of getCatalogBooksByMode(mode)) {
    const penSlug = writerSlug(book.author);
    if (book.legacyAuthor) {
      const legacySlug = writerSlug(book.legacyAuthor);
      if (!legacyPenSlugs.has(legacySlug)) legacyPenSlugs.set(legacySlug, penSlug);
    }
    if (isAgeRestrictedGenre(book.category)) continue;
    const works = worksByPen.get(penSlug) ?? new Map<string, WriterPortfolioWork>();
    const key = getCatalogBookKey(book);
    if (!works.has(key)) works.set(key, { book, title: getCatalogDisplayTitle(book, mode), mode, penSlug });
    worksByPen.set(penSlug, works);
  }
}

export function getWriterDirectory(): FollowingWriter[] {
  return writerAccounts.flatMap(account => getWriterPortfolio(account.slug)!.penNames.map(penName => ({
    name: penName.name,
    image: penName.image,
    username: account.slug,
    href: `/writers/${account.slug}?pen=${encodeURIComponent(penName.slug)}#writer-works`,
    workCount: penName.workCount,
  }))).sort((first, second) => first.name.localeCompare(second.name, "th"));
}

export function getWriterPortfolio(slug: string) {
  const requestedSlug = writerSlug(slug);
  const legacyPenSlug = legacyPenSlugs.get(requestedSlug);
  const readerAccount = getWriterAccount(requestedSlug) ?? (legacyPenSlug ? getWriterAccount(legacyPenSlug) : undefined);
  if (!readerAccount) return undefined;
  const penSlugs = readerAccount.penNames.map(writerSlug);
  const works = penSlugs.flatMap(penSlug => [...(worksByPen.get(penSlug)?.values() ?? [])]);
  const featuredStory = getWriterProfile(penSlugs[0])?.featuredStory;
  works.sort((a, b) => Number(b.title === featuredStory) - Number(a.title === featuredStory) || metricValue(b.book.views) - metricValue(a.book.views));
  const featuredWorks = new Map<string, WriterPortfolioWork>();
  for (const work of works) {
    if (!featuredWorks.has(work.penSlug)) featuredWorks.set(work.penSlug, work);
  }

  const penNames = penSlugs.map((penSlug, index) => {
    const penProfile = getWriterProfile(penSlug);
    const penWorks = works.filter(work => work.penSlug === penSlug);
    const views = penWorks.reduce((sum, { book }) => sum + metricValue(book.views), 0);
    return {
      slug: penSlug,
      name: readerAccount.penNames[index],
      image: penProfile?.image ?? penWorks[0]?.book.image ?? readerAccount.image,
      followers: readerAccount.penFollowers?.[penSlug] ?? penProfile?.followers,
      workCount: penWorks.length,
      views,
      // Demo reads use a different completion ratio for each pen within the account.
      reads: Math.round(views * [0.82, 0.76, 0.87][index]),
    };
  });

  return {
    readerAccount,
    memberSince: readerAccount.memberSince,
    socialLinks: readerAccount.socialLinks ?? [],
    works: [...featuredWorks.values(), ...works.filter(work => featuredWorks.get(work.penSlug) !== work)],
    penNames,
  };
}

import type { Metadata } from "next";
import BadgeCollection from "@/components/BadgeCollection";

export const metadata: Metadata = { title: "Badge ของฉัน | ARN SPACE" };

export default async function ProfileBadgesPage({ searchParams }: PageProps<"/profile/badges">) {
  const { badge } = await searchParams;
  const initialBadge = typeof badge === "string" ? badge : undefined;
  return <BadgeCollection initialBadge={initialBadge} key={initialBadge} />;
}

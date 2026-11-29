import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import { communityRooms, type CommunityRoom } from "@/data/communityRooms";
import { communityRoomHref } from "@/data/communityTags";
import CreateCommunityThreadForm from "./CreateCommunityThreadForm";

export default async function CommunityCreatePage({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) {
  const { room } = await searchParams;
  const initialRoom = typeof room === "string" && Object.hasOwn(communityRooms, room) ? room as CommunityRoom : "general";

  return (
    <div className="ds-page-shell min-h-screen">
      <CompactPageHeader backHref={communityRoomHref(initialRoom)} backLabel="กลับไปหน้าก่อนหน้า" brandHref="/" browserBack context="ตั้งกระทู้ใหม่" title={communityRooms[initialRoom].label} sticky />
      <main className="mx-auto max-w-3xl px-ds-4 py-ds-8">
        <section aria-labelledby="create-community-thread-title" className="ds-card p-ds-5 sm:p-ds-7">
          <h1 className="mb-ds-5 text-ds-h2" id="create-community-thread-title">ตั้งกระทู้</h1>
          <CreateCommunityThreadForm initialRoom={initialRoom} key={initialRoom} />
        </section>
      </main>
      <Footer responsive />
    </div>
  );
}

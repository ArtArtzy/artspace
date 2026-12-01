import TopMenu from "@/components/TopMenu";

export default function Loading() {
  return (
    <div className="ds-page-shell min-h-screen">
      <TopMenu sticky />
      <div className="p-ds-8" role="status">
        <div className="ds-card mx-auto max-w-6xl p-ds-8">
          <h2 className="text-ds-h3">กำลังเตรียมข้อมูลเชิงลึก</h2>
          <p className="mt-ds-2 text-ds-body-sm text-arn-muted">กำลังรวบรวมยอดอ่านและข้อมูลผู้อ่านของคุณ…</p>
        </div>
      </div>
    </div>
  );
}

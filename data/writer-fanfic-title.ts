const missingSource = "ยังไม่ได้ระบุต้นแบบ";

export const fanficTitleHelp = "ระบุต้นแบบในวงเล็บท้ายชื่อเรื่อง เช่น ชื่อเรื่อง (ชื่อต้นแบบ)";

export function hasFanficSource(title: string) {
  const parts = /^(.+)\(([^()]+)\)$/.exec(title.trim());
  const source = parts?.[2].trim();
  return Boolean(parts?.[1].trim() && source && source !== missingSource);
}

export function restoreFanficTitle(title: string) {
  const suffix = ` (${missingSource})`;
  return hasFanficSource(title) || title.endsWith(suffix) ? title : `${title}${suffix}`;
}

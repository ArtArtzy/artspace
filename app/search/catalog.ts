import type { ReadModeId } from "@/components/ReadSubMenu";
import { getCatalogBooksByMode, getCatalogBookSummary, getCatalogDisplayTitle } from "@/data/novelDetails";
import { isAgeRestrictedGenre } from "@/data/reader-preferences";
import { metricValue } from "@/data/storyMetrics";
import { writerProjectReaderHref } from "@/data/writer-projects";

export const modes = [
  ["novel", "นิยาย"],
  ["fanfic", "แฟนฟิค"],
  ["cartoon", "การ์ตูน"],
] as const satisfies readonly (readonly [ReadModeId, string])[];

export const fields = [
  ["all", "ทั้งหมด"],
  ["title", "ชื่อเรื่อง"],
  ["author", "นามปากกา"],
  ["synopsis", "เรื่องย่อ"],
  ["tags", "แท็ก"],
] as const;

export const formats = [["prose", "บรรยาย"], ["chat", "แชท"], ["comic", "การ์ตูน"]] as const;
export const statuses = [["ongoing", "กำลังเผยแพร่"], ["completed", "จบแล้ว"]] as const;
export const accessModes = [["open", "อ่านได้ทุกตอน"], ["locked", "มีตอนที่ล็อก"]] as const;
export const sorts = [
  ["relevance", "ความเกี่ยวข้อง"],
  ["views", "ยอดอ่านมากสุด"],
  ["likes", "ยอดไลก์มากสุด"],
  ["title", "ตามชื่อเรื่อง"],
] as const;

const views = ["list", "grid"] as const;
export const pageSize = 12;
const collator = new Intl.Collator("th", { numeric: true, sensitivity: "base" });
const aliases: Record<string, string> = {
  วาย: "boy love boys love bl",
  ยูริ: "girl love girls love gl yuri",
};

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
}

const catalog = modes.flatMap(([mode, modeLabel]) => {
  const seenTitles = new Set<string>();
  return getCatalogBooksByMode(mode).flatMap((book) => {
    const title = getCatalogDisplayTitle(book, mode);
    if (isAgeRestrictedGenre(book.category) || seenTitles.has(title)) return [];
    seenTitles.add(title);

    const summary = getCatalogBookSummary(book);
    const fandom = mode === "fanfic" ? title.match(/\(([^()]+)\)\s*$/)?.[1] : undefined;
    const tags = [...new Set(fandom ? [book.category, fandom, ...summary.tags] : summary.tags)];
    return [{
      book,
      title,
      mode,
      modeLabel,
      format: mode === "cartoon" ? "comic" : book.format ?? "prose",
      href: book.projectId ? writerProjectReaderHref({ id: book.projectId, title: book.title, mode })
        : `${mode === "novel" ? "/read" : `/read/${mode}`}?title=${encodeURIComponent(book.title)}`,
      ...summary,
      tags,
      views: metricValue(book.views),
      likes: metricValue(book.likes),
      index: {
        title: normalize(title),
        author: normalize(book.author),
        synopsis: normalize(summary.synopsis),
        tags: normalize([...tags, aliases[book.category] ?? ""].join(" ")),
      },
    }];
  });
});

export type CatalogResult = (typeof catalog)[number];
export const categories = [...new Set(catalog.map(({ book }) => book.category))].sort(collator.compare);

type Query = Record<string, string | string[] | undefined>;

function first(value: Query[string]) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function option<const Value extends string>(value: string, options: readonly (readonly [Value, string])[]) {
  return options.find(([key]) => key === value)?.[0] ?? "";
}

export function readSearchState(params: Query) {
  const page = Number(first(params.page));
  return {
    q: first(params.q).trim().slice(0, 160),
    mode: option(first(params.mode), modes),
    field: option(first(params.field), fields) || "all",
    category: categories.find((category) => category === first(params.category)) ?? "",
    format: option(first(params.format), formats),
    status: option(first(params.status), statuses),
    access: option(first(params.access), accessModes),
    sort: option(first(params.sort), sorts) || "relevance",
    view: views.find((view) => view === first(params.view)) ?? "list",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export type SearchState = ReturnType<typeof readSearchState>;

export function searchParamsFor(state: SearchState) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(state)) {
    if (value && !(key === "page" && value === 1) && !(key === "field" && value === "all")
      && !(key === "sort" && value === "relevance") && !(key === "view" && value === "list")) {
      params.set(key, String(value));
    }
  }
  return params;
}

export function searchHref(state: SearchState, changes: Partial<SearchState> = {}) {
  const params = searchParamsFor({ ...state, page: 1, ...changes });
  return params.size ? `/search?${params}` : "/search";
}

const weights = { title: 10, author: 7, tags: 5, synopsis: 2 };
const matchFields = ["title", "author", "tags", "synopsis"] as const;

export function searchCatalog(state: SearchState) {
  const query = normalize(state.q.replace(/#/g, ""));
  const terms = query ? [...new Set(query.split(" "))] : [];
  const activeFields = state.field === "all" ? matchFields : [state.field];
  const matches = catalog.flatMap((entry) => {
    if ((state.mode && entry.mode !== state.mode) ||
      (state.category && entry.book.category !== state.category) ||
      (state.format && entry.format !== state.format) ||
      (state.status && entry.status !== state.status) ||
      (state.access && entry.hasLockedEpisodes !== (state.access === "locked"))) return [];

    let score = 0;
    for (const term of terms) {
      const strongest = Math.max(...activeFields.map((field) => entry.index[field].includes(term) ? weights[field] : 0));
      if (!strongest) return [];
      score += strongest;
    }
    if (query) {
      for (const field of activeFields) {
        const value = entry.index[field];
        if (value === query) score += weights[field] * 4;
        else if (value.startsWith(query)) score += weights[field] * 2;
      }
    }
    return [{ entry, score }];
  });

  return matches.sort((a, b) => {
    if (state.sort === "title") return collator.compare(a.entry.title, b.entry.title);
    if (state.sort === "likes") return b.entry.likes - a.entry.likes || b.entry.views - a.entry.views;
    if (state.sort === "relevance" && b.score !== a.score) return b.score - a.score;
    return b.entry.views - a.entry.views || collator.compare(a.entry.title, b.entry.title);
  }).map(({ entry }) => entry);
}

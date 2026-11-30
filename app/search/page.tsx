import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { faArrowLeft, faArrowRight, faBookOpen, faBorderAll, faChevronDown, faList, faMagnifyingGlass, faRotateLeft, faSliders, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CompactPageHeader from "@/components/CompactPageHeader";
import Footer from "@/components/Footer";
import SearchResultCard from "./SearchResultCard";
import SearchSort from "./SearchSort";
import { accessModes, categories, fields, formats, modes, pageSize, readSearchState, searchCatalog, searchHref, searchParamsFor, sorts, statuses, type SearchState } from "./catalog";
import styles from "./Search.module.css";

export const metadata: Metadata = {
  title: "ค้นหาเรื่องอ่าน | ARN SPACE",
  description: "ค้นหานิยาย แฟนฟิค และการ์ตูนบน ARN SPACE ด้วยชื่อเรื่อง นามปากกา เรื่องย่อ หรือแท็ก",
};

const suggestions = ["แฟนตาซี", "เกิดใหม่", "วาย", "โรแมนติก", "ลึกลับ"];
const modeOptions = [["", "ทั้งหมด"], ...modes] as const;
const categoryOptions = categories.map((category) => [category, category] as const);
const linkStyle = "ds-focus inline-flex min-h-11 items-center justify-center rounded-ds-sm px-ds-3 text-ds-body-sm";
const pageControl = "ds-button-secondary min-h-11 min-w-11 px-ds-2 text-ds-body-sm";

function HiddenSearchFields({ state, omit }: { state: SearchState; omit: readonly string[] }) {
  return [...searchParamsFor({ ...state, page: 1 })].map(([name, value]) =>
    omit.includes(name) ? null : <input key={name} name={name} type="hidden" value={value} />,
  );
}

function FilterSelect({ name, label, allLabel, options, value }: {
  name: string;
  label: string;
  allLabel: string;
  options: readonly (readonly [string, string])[];
  value: string;
}) {
  return (
    <label className="grid min-w-0 gap-ds-1 text-ds-body-sm text-arn-muted">
      {label}
      <select className="ds-input min-h-11 w-full px-ds-2 text-arn-text sm:px-ds-3" defaultValue={value} name={name}>
        <option value="">{allLabel}</option>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

function SearchPagination({ state, page, pageCount }: { state: SearchState; page: number; pageCount: number }) {
  const numbers = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((number) => number >= 1 && number <= pageCount)
    .sort((a, b) => a - b);
  const href = (number: number) => `${searchHref(state, { page: number })}#results`;

  return (
    <nav aria-label="หน้าผลการค้นหา" className="mt-ds-8 flex flex-wrap items-center justify-center gap-ds-2">
      {page > 1 && <Link aria-label="หน้าก่อนหน้า" className={pageControl} href={href(page - 1)}><FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faArrowLeft} /></Link>}
      {numbers.map((number, index) => (
        <Fragment key={number}>
          {index > 0 && number - numbers[index - 1] > 1 && <span aria-hidden="true" className="text-arn-muted">…</span>}
          {number === page ? (
            <span aria-current="page" className="ds-button-primary min-h-11 min-w-11 px-ds-2 text-ds-body-sm">{number}</span>
          ) : <Link aria-label={`หน้า ${number}`} className={pageControl} href={href(number)}>{number}</Link>}
        </Fragment>
      ))}
      {page < pageCount && <Link aria-label="หน้าถัดไป" className={pageControl} href={href(page + 1)}><FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faArrowRight} /></Link>}
    </nav>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const state = readSearchState(await searchParams);
  const results = searchCatalog(state);
  const pageCount = Math.ceil(results.length / pageSize);
  const page = Math.min(state.page, Math.max(1, pageCount));
  const offset = (page - 1) * pageSize;
  const activeFilterCount = [state.mode, state.category, state.format, state.status, state.access].filter(Boolean).length;
  const clearFiltersHref = searchHref(state, { mode: "", category: "", format: "", status: "", access: "", field: "all" });
  const clearQueryHref = searchHref(state, { q: "", field: "all" });

  return (
    <div className="ds-page-shell flex min-h-screen flex-col">
      <CompactPageHeader
        backHref="/"
        backLabel="กลับหน้าหลัก"
        brandHref="/"
        context="ค้นหา"
        title={state.q || "ค้นหาเรื่องอ่าน"}
        sticky
      />
      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-ds-4 px-ds-4 py-ds-4 md:space-y-ds-5 md:px-ds-6 md:py-ds-8">
        <section aria-labelledby="search-title" className={`ds-section ${styles.hero} p-ds-4 md:p-ds-8`}>
          <div aria-hidden="true" className={styles.heroArt}>
            <Image alt="" fill sizes="270px" src="/images/arn-auth-story-world.webp" />
          </div>
          <div className={styles.heroContent}>
            <h1 className="text-ds-h2 md:text-ds-h1" id="search-title">ค้นหาเรื่องที่อยากอ่าน</h1>
            <p className="mt-ds-2 text-ds-body text-arn-muted">ค้นจากชื่อเรื่อง นามปากกา เรื่องย่อ หรือแท็กที่คุณสนใจ</p>
            <Form action="/search" className="mt-ds-5 flex max-w-2xl gap-ds-2" role="search">
              <HiddenSearchFields state={state} omit={["q"]} />
              <div className="ds-input flex min-w-0 flex-1 items-center gap-ds-2 px-ds-3">
                <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-arn-accent-soft" icon={faMagnifyingGlass} />
                <input aria-label="คำค้น" className="min-h-11 min-w-0 flex-1 bg-transparent text-ds-body text-arn-text outline-none placeholder:text-arn-muted [&::-webkit-search-cancel-button]:hidden" defaultValue={state.q} key={state.q} maxLength={160} name="q" placeholder="ชื่อเรื่อง นามปากกา หรือแท็ก" type="search" />
                {state.q && (
                  <Link aria-label="ล้างคำค้น" className="ds-focus grid h-8 w-8 shrink-0 place-items-center rounded-ds-sm text-arn-muted hover:text-arn-text" href={clearQueryHref}>
                    <FontAwesomeIcon aria-hidden="true" className="h-3.5 w-3.5" icon={faXmark} />
                  </Link>
                )}
              </div>
              <button className="ds-button-primary min-h-11 shrink-0 px-ds-3 text-ds-body-sm sm:px-ds-6" type="submit">ค้นหา</button>
            </Form>
            <div className="mt-ds-3 flex flex-wrap items-center gap-ds-2">
              <span className="text-ds-body-sm text-arn-muted">ลองค้นหา</span>
              {suggestions.map((word) => (
                <Link className="ds-chip ds-focus min-h-9 px-ds-3 text-ds-body-sm hover:border-arn-border-strong hover:text-arn-accent-soft" href={searchHref(state, { q: word, field: "all" })} key={word}>{word}</Link>
              ))}
            </div>
          </div>
        </section>

        <details className="ds-card group">
          <summary className="ds-focus flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-ds-3 gap-y-ds-1 rounded-ds-md px-ds-4 py-ds-2 text-ds-body-sm font-medium hover:text-arn-accent-soft md:px-ds-5 [&::-webkit-details-marker]:hidden">
            <FontAwesomeIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-arn-accent-soft" icon={faSliders} />
            <span>ตัวกรองขั้นสูง</span>
            {activeFilterCount > 0 && <span className="ds-chip px-ds-2">ใช้ {activeFilterCount} ตัวกรอง</span>}
            <FontAwesomeIcon aria-hidden="true" className="ml-auto h-3 w-3 shrink-0 text-arn-muted group-open:rotate-180" icon={faChevronDown} />
          </summary>
          <section aria-label="ตัวกรองการค้นหา" className="border-t border-arn-border p-ds-4 md:p-ds-5">
            <nav aria-label="ประเภทเรื่อง" className="grid grid-cols-4 gap-ds-1 sm:flex sm:flex-wrap sm:gap-ds-2">
              {modeOptions.map(([mode, label]) => (
                <Link aria-current={state.mode === mode ? "page" : undefined} className={`${state.mode === mode ? "ds-button-primary" : "ds-button-secondary"} min-h-11 px-ds-1 text-ds-body-sm sm:px-ds-4`} href={searchHref(state, { mode })} key={mode} scroll={false}>{label}</Link>
              ))}
            </nav>
            <Form action="/search" className="mt-ds-4 grid grid-cols-2 items-end gap-ds-3 md:grid-cols-4 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]" key={searchHref(state)}>
              <HiddenSearchFields state={state} omit={["category", "format", "status", "access"]} />
              <FilterSelect allLabel="ทุกหมวด" label="หมวดหมู่" name="category" options={categoryOptions} value={state.category} />
              <FilterSelect allLabel="ทุกรูปแบบ" label="รูปแบบการอ่าน" name="format" options={formats} value={state.format} />
              <FilterSelect allLabel="ทุกสถานะ" label="สถานะเรื่อง" name="status" options={statuses} value={state.status} />
              <FilterSelect allLabel="ทั้งหมด" label="การเข้าถึง" name="access" options={accessModes} value={state.access} />
              <div className="col-span-2 flex flex-wrap gap-ds-2 md:col-span-4 xl:col-span-1">
                <button className="ds-button-secondary min-h-11 px-ds-3 text-ds-body-sm" type="submit">ใช้ตัวกรอง</button>
                <Link className={`${linkStyle} gap-ds-2 text-arn-muted hover:text-arn-accent-soft`} href={clearFiltersHref} scroll={false}>
                  <FontAwesomeIcon aria-hidden="true" className="h-3 w-3" icon={faRotateLeft} /> ล้างตัวกรอง
                </Link>
              </div>
            </Form>
          </section>
        </details>

        <section aria-labelledby="results-title" className="scroll-mt-24" id="results">
          <nav aria-label="ค้นหาใน" className="flex flex-wrap justify-between gap-x-ds-1 border-b border-arn-border sm:justify-start">
            {fields.map(([field, label]) => (
              <Link aria-current={state.field === field ? "page" : undefined} className={`${linkStyle} rounded-b-none border-b-2 max-sm:px-ds-1 ${state.field === field ? "border-arn-accent font-semibold text-arn-accent-soft" : "border-transparent text-arn-muted hover:text-arn-text"}`} href={searchHref(state, { field })} key={field} scroll={false}>{label}</Link>
            ))}
          </nav>
          <div className="my-ds-4 flex flex-wrap items-center justify-between gap-ds-3">
            <div className="min-w-0 max-w-full">
              <h2 className="break-words text-ds-h2" id="results-title">
                {state.q ? <>ผลการค้นหา <span className="text-arn-accent-soft">“{state.q}”</span></> : "สำรวจเรื่องอ่าน"}
              </h2>
              <p className="mt-ds-1 text-ds-body-sm text-arn-muted">พบ {results.length.toLocaleString("th-TH")} เรื่อง</p>
            </div>
            <div className="flex max-w-full flex-wrap items-center gap-ds-3">
              <SearchSort key={state.sort} options={sorts.map(([value, label]) => ({ value, label, href: searchHref(state, { sort: value }) }))} value={state.sort} />
              <nav aria-label="รูปแบบการแสดงผล" className="flex gap-ds-1">
                {([["list", "แบบรายการ", faList], ["grid", "แบบตาราง", faBorderAll]] as const).map(([view, label, icon]) => (
                  <Link aria-current={state.view === view ? "page" : undefined} aria-label={label} className={`${state.view === view ? "ds-button-primary" : "ds-button-secondary"} min-h-11 min-w-11`} href={searchHref(state, { view, page })} key={view} scroll={false} title={label}>
                    <FontAwesomeIcon aria-hidden="true" className="h-4 w-4" icon={icon} />
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {results.length ? (
            <div className={`grid gap-ds-3 md:gap-ds-4 ${state.view === "grid" ? "grid-cols-2 md:grid-cols-4 xl:grid-cols-6" : "lg:grid-cols-2"}`}>
              {results.slice(offset, offset + pageSize).map((result) => <SearchResultCard key={result.href} result={result} view={state.view} />)}
            </div>
          ) : (
            <div className="ds-card grid justify-items-center gap-ds-3 p-ds-6 text-center md:p-ds-10">
              <FontAwesomeIcon aria-hidden="true" className="h-6 w-6 text-arn-accent-soft" icon={faBookOpen} />
              <h3 className="text-ds-h3">ไม่พบเรื่องที่ตรงกับการค้นหา</h3>
              <p className="text-ds-body text-arn-muted">ลองใช้คำค้นสั้นลง เปลี่ยนไปค้นในทุกส่วน หรือล้างตัวกรองเพื่อดูเรื่องเพิ่มเติม</p>
              <Link className="ds-button-secondary min-h-11 px-ds-4 text-ds-body-sm" href="/search">ดูเรื่องทั้งหมด</Link>
            </div>
          )}
          {pageCount > 1 && <SearchPagination page={page} pageCount={pageCount} state={state} />}
        </section>
      </main>
      <Footer responsive />
    </div>
  );
}

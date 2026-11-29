"use client";

import { useRouter } from "next/navigation";

export default function SearchSort({ value, options }: { value: string; options: { value: string; label: string; href: string }[] }) {
  const router = useRouter();

  return (
    <label className="flex flex-wrap items-center gap-x-ds-2 gap-y-ds-1 text-ds-body-sm text-arn-muted">
      เรียงตาม
      <select
        className="ds-input min-h-11 max-w-full px-ds-3 text-arn-text"
        defaultValue={value}
        onChange={(event) => {
          const selected = options.find((option) => option.value === event.target.value);
          if (selected) router.push(selected.href, { scroll: false });
        }}
      >
        {options.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
      </select>
    </label>
  );
}

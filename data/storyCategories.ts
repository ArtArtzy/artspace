export const maxSecondaryCategories = 3;

export function normalizeSecondaryCategories(primaryCategory: string, categories: unknown): string[] {
  if (!Array.isArray(categories)) return [];

  const unique = new Set<string>();
  for (const item of categories) {
    if (typeof item !== "string") continue;
    const category = item.trim();
    if (category && category !== primaryCategory) unique.add(category);
    if (unique.size === maxSecondaryCategories) break;
  }
  return [...unique];
}

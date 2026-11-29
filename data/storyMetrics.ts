export function metricValue(metric: string) {
  const value = Number.parseFloat(metric.replaceAll(",", ""));
  if (!Number.isFinite(value)) return 0;
  if (metric.endsWith("M")) return value * 1_000_000;
  if (metric.endsWith("K")) return value * 1_000;
  return value;
}

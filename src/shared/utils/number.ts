const formatters = new Map<number, Intl.NumberFormat>();

export function formatAmount(value: number, maxFractionDigits = 2): string {
  if (!Number.isFinite(value)) return "0";
  let formatter = formatters.get(maxFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: maxFractionDigits,
    });
    formatters.set(maxFractionDigits, formatter);
  }
  return formatter.format(value);
}

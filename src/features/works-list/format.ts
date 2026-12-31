// How numbers look on screen (contracts.md: money with 2 decimals, e.g. 1,234,567.00).
const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 17500000 → "17,500,000.00", null → "—" */
export function formatMoney(value: number | null): string {
  return value === null ? "—" : money.format(value);
}
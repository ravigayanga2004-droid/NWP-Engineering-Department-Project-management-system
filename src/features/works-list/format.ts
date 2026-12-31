// How numbers look in the works list: 2 decimals with thousands separators.
// "Rs" is not included; contracts.md shows it as "Rs 1,234,567.00" where it stands alone.
const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 17500000 → "17,500,000.00", null → "—" */
export function formatMoney(value: number | null): string {
  return value === null ? "—" : money.format(value);
}

const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatAmount(amount: number) {
  return `Rs ${money.format(amount)}`;
}

export function WorkDate({ value }: { value?: string }) {
  if (!value) return <>—</>;

  // A Postgres date is a calendar day. Converting it to a timestamp can shift it.
  const [year, month, day] = value.split("-");
  return <time dateTime={value}>{day}/{month}/{year}</time>;
}

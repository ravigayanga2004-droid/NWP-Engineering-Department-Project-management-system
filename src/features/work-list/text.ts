// All words shown on the works list screen come from messages/en/works-list.json.
// TEMPORARY: next-intl is not set up yet (Member 1, week 2). When it is,
// replace `text.x` with `t("x")` from useTranslations("works-list") / getTranslations("works-list").
import en from "../../../messages/en/works-list.json";

export const text = en;

/** Puts values into a message: fill("Showing {from}", { from: 1 }) → "Showing 1" */
export function fill(message: string, values: Record<string, string | number>) {
  return message.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
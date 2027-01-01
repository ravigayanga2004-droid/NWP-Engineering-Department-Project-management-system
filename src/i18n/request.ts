import { cookies } from "next/headers";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

const locales = ["en", "si", "ta"] as const;

export default getRequestConfig(async ({ locale: requestedLocale }) => {
  const preferredLocale =
    requestedLocale ?? (await cookies()).get("NEXT_LOCALE")?.value;
  const locale = hasLocale(locales, preferredLocale) ? preferredLocale : "en";

  const [common, auth, shell, worksList, estimates] = await Promise.all([
    import(`../../messages/${locale}/common.json`),
    import(`../../messages/${locale}/auth.json`),
    import(`../../messages/${locale}/shell.json`),
    import(`../../messages/${locale}/works-list.json`),
    import(`../../messages/${locale}/estimates.json`),
  ]);

  return {
    locale,
    messages: {
      common: common.default,
      auth: auth.default,
      shell: shell.default,
      "works-list": worksList.default,
      estimates: estimates.default,
    },
  };
});

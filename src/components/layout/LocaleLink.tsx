"use client";

import { Link, usePathname } from "@/lib/i18n/navigation";

export function LocaleLink({ locale, label, title }: { locale: "ru" | "en"; label: string; title: string }) {
  const pathname = usePathname();
  return (
    <Link
      href={pathname}
      locale={locale}
      hrefLang={locale}
      lang={locale}
      title={title}
      className="lang"
    >
      {label}
    </Link>
  );
}

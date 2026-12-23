import { Link } from "@/lib/i18n/navigation";
import type { Content } from "@/content";
import { LocaleLink } from "./LocaleLink";
import { SoundToggle } from "./SoundToggle";

export function Header({ content: c }: { content: Content }) {
  const other = c.locale === "ru" ? "en" : "ru";
  const nav = [
    ["spec", c.ui.nav.spec],
    ["work", c.ui.nav.work],
    ["stack", c.ui.nav.stack],
    ["projects", c.ui.nav.projects],
    ["contact", c.ui.nav.contact],
  ] as const;

  return (
    <header className="site-head">
      <div className="site-bar">
        <Link href="/" className="site-name">
          {c.hero.name}
        </Link>
        <nav aria-label={c.ui.menu}>
          <ul className="site-nav">
            {nav.map(([id, label]) => (
              <li key={id}>
                <Link href={`/#${id}`}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <SoundToggle on={c.ui.sound.on} off={c.ui.sound.off} />
        <LocaleLink locale={other} label={c.ui.lang.other} title={c.ui.lang.otherName} />
      </div>
    </header>
  );
}

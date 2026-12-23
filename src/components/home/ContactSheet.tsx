import { FileDown, Phone, Send } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { SITE, mailHref, whatsappHref } from "@/content/site";
import type { Content } from "@/content";
import { rich } from "@/components/case/rich";

export function ContactSheet({ content: c }: { content: Content }) {
  const k = c.contact;
  const cv = `/cv/kalachev-cv-${c.locale}.pdf`;
  return (
    <section id="contact" aria-labelledby="contact-title" className="chapter ch-contact contact" data-chapter>
      <div className="contact-set" aria-hidden data-dio="set-phone" />
      <div className="wrap contact-in">
        <h2 id="contact-title" className="display title">
          {k.title}
        </h2>
        <p className="lede">{rich(k.intro)}</p>
        <a href={SITE.phoneHref} className="display num contact-phone">
          {SITE.phone}
        </a>
        <div className="actions">
          <a className="btn btn-primary" href={SITE.phoneHref}>
            <Phone aria-hidden />
            {c.ui.actions.call}
          </a>
          <a className="btn" href={SITE.telegramHref} target="_blank" rel="noopener">
            <Send aria-hidden />
            {c.ui.actions.telegram}
          </a>
          <a className="btn" href={cv} download>
            <FileDown aria-hidden />
            {c.ui.actions.cv}
          </a>
        </div>
        <ul className="contact-more">
          <li>
            <a className="link" href={whatsappHref(c.ui.whatsappText)} target="_blank" rel="noopener">
              WhatsApp
            </a>
          </li>
          <li>
            <a className="link" href={mailHref(c.ui.mailSubject)}>
              {SITE.email}
            </a>
          </li>
          <li>
            <a className="link" href={SITE.github} target="_blank" rel="noopener">
              GitHub
            </a>
          </li>
          {SITE.hh ? (
            <li>
              <a className="link" href={SITE.hh} target="_blank" rel="noopener">
                hh.ru
              </a>
            </li>
          ) : null}
          <li>
            <Link className="link" href="/cv">
              {k.rows.cv} {k.cvHtml}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

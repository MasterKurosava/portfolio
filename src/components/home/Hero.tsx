import { FileDown, Phone, Send } from "lucide-react";
import { SITE } from "@/content/site";
import type { Content } from "@/content";
import { rich } from "@/components/case/rich";

/**
 * The first screen: a set with the name in big letters and Mikhail as a cardboard cut-out among
 * them (`set-hero`). The heading and the photo below are what the set is made from; they are the
 * page itself without the 3D, and stay in the DOM under it. The copy stands on the floor in front.
 */
export function Hero({ content: c }: { content: Content }) {
  const h = c.hero;
  const cv = `/cv/kalachev-cv-${c.locale}.pdf`;
  const [roleTitle, ...roleRest] = h.role.split(" · ");
  const [first, ...last] = h.name.split(" ");
  return (
    <section aria-labelledby="name" className="chapter ch-hero hero" data-chapter>
      <div className="hero-set" data-dio="set-hero" data-dio-intro data-dio-load="eager" data-name={h.name}>
        <h1 id="name" className="hero-name">
          <span>{first}</span> <span>{last.join(" ")}</span>
        </h1>
        <img src="/images/standee.webp" alt={h.photoAlt} width={1000} height={845} fetchPriority="high" className="hero-photo" />
      </div>
      <div className="hero-copy">
        <div>
          <p className="hero-role">
            {roleTitle} <span>{roleRest.join(" · ")}</span>
          </p>
          <p className="hero-lead">{rich(h.lead)}</p>
        </div>
        <div className="hero-side">
          <div id="hero-actions" className="actions">
            <a className="btn btn-primary" href={SITE.telegramHref} target="_blank" rel="noopener">
              <Send aria-hidden />
              {c.ui.actions.telegram}
            </a>
            {/* On phones these two are round icon buttons; their labels stay for screen readers. */}
            <a className="btn btn-icon" href={SITE.phoneHref} aria-label={`${c.ui.actions.call}: ${SITE.phone}`}>
              <Phone aria-hidden />
              <span className="num max-md:sr-only">{SITE.phone}</span>
            </a>
            <a className="btn btn-icon" href={cv} download>
              <FileDown aria-hidden />
              <span className="max-md:sr-only">{c.ui.actions.cv}</span>
            </a>
          </div>
          <p className="hero-now">{rich(h.now)}</p>
        </div>
      </div>
    </section>
  );
}

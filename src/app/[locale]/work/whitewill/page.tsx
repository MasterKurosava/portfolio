import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, Phone, Send } from "lucide-react";
import { getContent } from "@/content";
import { type CasePart, getCases } from "@/content/cases";
import { SITE } from "@/content/site";
import { Link } from "@/lib/i18n/navigation";
import { absoluteUrl, localeUrl, resolveSiteOrigin } from "@/lib/site";
import { Sheet } from "@/components/sheet/Sheet";
import { QuoteBlock } from "@/components/home/QuoteBlock";
import { Chapter, Panel } from "@/components/home/Chapter";
import { SpecTable } from "@/components/case/SpecTable";
import { JsonLd } from "@/components/case/JsonLd";
import { CASE_DATE, caseMetadata } from "@/components/case/metadata";

const PATH = "/work/whitewill";
const IMAGE = { url: "/media/ww-cover-d.webp", width: 1680, height: 1001 };

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return caseMetadata(locale, PATH, getCases(locale).whitewill.meta, IMAGE);
}

function CaseText({ part }: { part: CasePart }) {
  return (
    <div id={part.id} className="case-part">
      <h2 className="case-sub">{part.title}</h2>
      {part.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </div>
  );
}

/** One piece of the work beside the tower: its key number, then the text. */
function Part({ part, children }: { part: CasePart; children?: React.ReactNode }) {
  return (
    <Panel>
      {children}
      <CaseText part={part} />
    </Panel>
  );
}

export default async function WhitewillPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const c = getContent(locale);
  const k = getCases(locale).whitewill;
  const ww = c.work.whitewill;
  const w = k.work;
  const origin = await resolveSiteOrigin();
  const url = localeUrl(locale, PATH, origin);
  const person = `${origin}/#person`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.hero.name, item: localeUrl(locale, "/", origin) },
          { "@type": "ListItem", position: 2, name: k.meta.crumb, item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: k.headline,
        description: k.meta.description,
        inLanguage: locale,
        url,
        mainEntityOfPage: url,
        image: absoluteUrl(IMAGE.url, origin),
        datePublished: CASE_DATE,
        dateModified: CASE_DATE,
        author: { "@id": person },
        publisher: { "@id": person },
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@type": "Organization", name: "Whitewill" },
        keywords: k.meta.keywords.join(", "),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <Chapter
        id="case"
        theme="ch-city"
        labelledBy="case-title"
        set="set-tower"
        alt={k.setAlt}
        data={{ "data-times": `${w.speed.from} ${w.speed.unit}|${w.speed.to} ${w.speed.unit}` }}
      >
        <Panel>
          <h1 id="case-title" className="case-title">
            {k.headline}
          </h1>
          {/* The mobile action bar shows once this line has scrolled away. */}
          <p id="hero-actions" className="fine">
            {ww.meta}
          </p>
          <p className="lede">{k.lead}</p>
        </Panel>
        <Part part={w.catalog}>
          <p className="case-key">
            <b className="display">7 <i>→</i> 1</b> {w.catalog.keyLabel}
          </p>
        </Part>
        <Part part={w.pages} />
        <Part part={w.speed}>
          <p className="case-key" aria-hidden>
            <b className="display">
              <s>{w.speed.from}</s> <i>→</i> {w.speed.to} {w.speed.unit}
            </b>
          </p>
        </Part>
        <Part part={w.sync}>
          <p className="case-key">
            <b className="display">{w.sync.key}</b> {w.sync.keyLabel}
          </p>
        </Part>
        <Panel>
          <CaseText part={w.crm} />
          <CaseText part={w.devops} />
        </Panel>
      </Chapter>

      <Sheet id="facts" title={k.facts.caption} content={c}>
        <SpecTable caption="" rows={k.facts.rows} />
      </Sheet>

      <Sheet id="recommendation" no={4} title={k.quote.title} intro={k.quote.intro} content={c}>
        <div className="md:w-8/12">
          <QuoteBlock quote={c.work.quotes.whitewill} content={c} />
        </div>
      </Sheet>

      <Sheet id="contact" no={5} title={k.contact.title} intro={k.contact.intro} content={c}>
        <div className="flex flex-wrap gap-3">
          <a className="btn w-full sm:w-auto" href={SITE.phoneHref}>
            <Phone aria-hidden />
            <span className="num">{SITE.phone}</span>
          </a>
          <a className="btn btn-primary w-full sm:w-auto" href={SITE.telegramHref} target="_blank" rel="noopener">
            <Send aria-hidden />
            {c.ui.actions.telegram}
          </a>
        </div>
        <ul className="m-0 mt-10 flex list-none flex-wrap gap-x-8 gap-y-4 p-0">
          <li>
            <Link href="/#work" className="link inline-flex min-h-11 items-center gap-2 font-medium">
              <ArrowLeft aria-hidden className="h-[1em] w-[1em]" />
              {k.contact.back}
            </Link>
          </li>
          <li>
            <Link href="/projects/diorama" className="link inline-flex min-h-11 items-center gap-2 font-medium">
              {c.projects.diorama.links.page}
              <ArrowRight aria-hidden className="h-[1em] w-[1em]" />
            </Link>
          </li>
        </ul>
      </Sheet>
    </>
  );
}

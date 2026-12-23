import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { MARKETS } from "@/content/site";
import type { Content } from "@/content";
import { plain, rich } from "@/components/case/rich";
import { Chapter, Panel } from "./Chapter";
import { QuoteBlock } from "./QuoteBlock";

/** «Whitewill: каталог…»: the company stands large, what was built there under it. */
function CompanyHead({ id, title }: { id: string; title: string }) {
  const [company, ...rest] = plain(title).split(": ");
  return (
    <h2 id={`${id}-title`} className="company">
      <span className="display">{company}</span>
      {rest.length ? <span className="visually-hidden">: </span> : null}
      <span className="company-what">{rest.join(": ")}</span>
    </h2>
  );
}

function Points({ points }: { points: Content["work"]["whitewill"]["points"] }) {
  return (
    <ul className="points">
      {points.map((point) => (
        <li key={point.title}>
          <h3>{rich(point.title)}</h3>
          <p>{rich(point.text)}</p>
        </li>
      ))}
    </ul>
  );
}

export function WorkSheet({ content: c }: { content: Content }) {
  const w = c.work;
  const ww = w.whitewill;
  const sync = ww.parts.sync;
  const chart = w.teknolab.chart;
  return (
    <>
      <Chapter
        id="whitewill"
        theme="ch-city"
        labelledBy="whitewill-title"
        set="set-city"
        alt={sync.cityAlt}
        data={{ "data-markets": MARKETS.map((m) => sync.markers[m.id]).join("|") }}
      >
        <Panel>
          <CompanyHead id="whitewill" title={ww.title} />
          <p className="lede">{rich(ww.context)}</p>
          <p className="fine">{sync.figure}</p>
        </Panel>
        <Panel>
          <Points points={ww.points.slice(0, 3)} />
        </Panel>
        <Panel>
          <Points points={ww.points.slice(3)} />
        </Panel>
        <Panel>
          <p className="display peak">{sync.key}</p>
          <p className="peak-label">{sync.keyLabel}</p>
          <p className="lede">{sync.cityCaption}</p>
        </Panel>
        <Panel>
          <QuoteBlock quote={w.quotes.whitewill} content={c} />
          <Link href="/work/whitewill" className="btn">
            {ww.link}
            <ArrowRight aria-hidden />
          </Link>
        </Panel>
      </Chapter>

      <Chapter id="voton" theme="ch-voton" labelledBy="voton-title" set="set-blocks" alt={w.voton.setAlt}>
        <Panel>
          <CompanyHead id="voton" title={w.voton.title} />
          <p className="lede">{rich(w.voton.text[0])}</p>
        </Panel>
        <Panel>
          <p className="lede">{rich(w.voton.text[1])}</p>
          <p className="years">
            <span>
              <b className="display">{w.voton.years.from}</b> {w.voton.years.fromLabel}
            </span>
            <span>
              <b className="display">{w.voton.years.to}</b> {w.voton.years.toLabel}
            </span>
          </p>
          <a href="#projects" className="btn">
            {w.voton.link}
            <ArrowRight aria-hidden />
          </a>
        </Panel>
        <Panel>
          <QuoteBlock quote={w.quotes.voton} content={c} />
        </Panel>
      </Chapter>

      <Chapter
        id="teknolab"
        theme="ch-market"
        labelledBy="teknolab-title"
        set="set-market"
        alt={w.teknolab.setAlt}
        data={{ "data-rows": JSON.stringify(chart.rows), "data-competitor": chart.competitor, "data-seller": chart.seller }}
      >
        <Panel>
          <CompanyHead id="teknolab" title={w.teknolab.title} />
          <p className="lede">{rich(w.teknolab.text[0])}</p>
        </Panel>
        <Panel>
          <p className="lede">{rich(w.teknolab.text[1])}</p>
          <p className="fine">{w.teknolab.figure}</p>
        </Panel>
        <Panel>
          <QuoteBlock quote={w.quotes.teknolab} content={c} />
        </Panel>
      </Chapter>
    </>
  );
}

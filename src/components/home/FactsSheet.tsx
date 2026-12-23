import type { Content } from "@/content";
import { rich } from "@/components/case/rich";

const THEME: Record<string, string> = { whitewill: "ch-city", voton: "ch-voton", teknolab: "ch-market" };

/** What a recruiter checks first, then the three companies as doors into their chapters. */
export function FactsSheet({ content: c }: { content: Content }) {
  const h = c.hero;
  const w = c.work;
  return (
    <section id="spec" aria-labelledby="spec-title" className="chapter ch-facts">
      <div className="wrap facts">
        <h2 id="spec-title" className="display facts-title">
          {h.specCaption}
        </h2>
        <dl className="facts-numbers">
          {h.numbers.map((n) => (
            <div key={n.label}>
              <dd className="display">{n.value}</dd>
              <dt>{n.label}</dt>
            </div>
          ))}
        </dl>
        <dl className="facts-list">
          {h.spec.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{rich(row.value)}</dd>
            </div>
          ))}
          <div>
            <dt>{h.stack.label}</dt>
            <dd className="facts-stack">{h.stack.main.join(", ")}</dd>
          </div>
          <div className="facts-also">
            <dt>{h.stack.alsoLabel}</dt>
            <dd>{h.stack.also.join(", ")}</dd>
          </div>
        </dl>
      </div>

      <div id="work" className="wrap doors-wrap">
        <h2 className="display doors-title">{w.title}</h2>
        <p className="lede">{rich(w.intro)}</p>
        <ol className="doors">
          {w.rows.map((row) => (
            <li key={row.rev} className={`chapter door ${THEME[row.href.slice(1)] ?? ""}`}>
              <a href={row.href}>
                <span className="display door-name">{row.company}</span>
                <span className="door-main">
                  {row.main}
                  <span>
                    {row.role}, {row.place}
                  </span>
                </span>
                <span className="door-time num">
                  {row.period}
                  <span>{row.length}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

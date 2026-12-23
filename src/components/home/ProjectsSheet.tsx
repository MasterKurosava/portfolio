import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SITE } from "@/content/site";
import { Link } from "@/lib/i18n/navigation";
import type { Content } from "@/content";
import { rich } from "@/components/case/rich";
import { Bridge } from "./Chapter";
import { Lab } from "./Lab";

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="btn">
      {children}
      <ArrowUpRight aria-hidden />
    </a>
  );
}

/** His own library, live: the word on the stage is drawn by it, and the visitor sets it. */
export function ProjectsSheet({ content: c }: { content: Content }) {
  const p = c.projects;
  const d = p.diorama;
  return (
    <section id="projects" aria-labelledby="projects-title" className="chapter ch-lab">
      <Bridge from="crate" to="ember" />
      <div className="wrap lab-head">
        <h2 id="projects-title" className="display title">
          {p.title}
        </h2>
        <p className="lede">{rich(p.intro)}</p>
      </div>
      <article aria-labelledby="diorama-title">
        <h3 id="diorama-title" className="visually-hidden">
          {d.title}
        </h3>
        <div className="wrap">
          <Lab pick={d.tryPick} word={d.tryWord} />
        </div>
        <div className="wrap lab-about">
          <div>
            {d.text.map((t) => (
              <p key={t} className="lede">
                {rich(t)}
              </p>
            ))}
          </div>
          <div>
            <dl className="lab-numbers">
              {d.numbers.map((n) => (
                <div key={n.label}>
                  <dd className="display">{n.value}</dd>
                  <dt>{n.label}</dt>
                </div>
              ))}
            </dl>
            <div className="actions">
              <Out href={SITE.diorama.docs}>dioramajs.dev</Out>
              <Out href={SITE.diorama.repo}>GitHub</Out>
              <Link href="/projects/diorama" className="btn">
                {d.links.page}
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </article>

      <article aria-labelledby="intouch-title" className="wrap intouch">
        <div>
          <h3 id="intouch-title" className="display subtitle">
            {p.intouch.title}
          </h3>
          <p className="lede">{rich(p.intouch.text)}</p>
          <div className="actions">
            <Out href={SITE.intouch}>{p.intouch.link}</Out>
          </div>
        </div>
        <div className="intouch-shots">
          <img
            src="/media/intouch-desktop.webp"
            alt={p.intouch.desktopAlt}
            width={2000}
            height={1250}
            loading="lazy"
            data-dio="device"
            data-dio-frame="laptop"
            data-dio-color="#d9c8bf"
            data-dio-yaw="14"
            data-dio-pitch="7"
            data-dio-scale="1.12"
          />
          <img
            src="/media/intouch-mobile.webp"
            alt={p.intouch.mobileAlt}
            width={900}
            height={1948}
            loading="lazy"
            data-dio="device"
            data-dio-frame="phone"
            data-dio-color="#ff5a36"
            data-dio-yaw="-16"
          />
        </div>
      </article>
    </section>
  );
}

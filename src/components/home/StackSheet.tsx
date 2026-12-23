import type { Content } from "@/content";
import { rich } from "@/components/case/rich";
import { Chapter, Panel } from "./Chapter";

/** The stack as a product in four floors; the floor being read slides out of the pile. */
export function StackSheet({ content: c }: { content: Content }) {
  const s = c.stack;
  return (
    <Chapter id="stack" theme="ch-stack" labelledBy="stack-title" set="set-stack" alt={s.setAlt} bridge={["fruit", "crate"]}>
      <Panel>
        <h2 id="stack-title" className="display title">
          {s.title}
        </h2>
        <p className="lede">{rich(s.intro)}</p>
      </Panel>
      {s.parts.map((part) => (
        <Panel key={part.pos}>
          <h3 className="display subtitle">{part.title}</h3>
          <p className="lede">{part.text}</p>
          <p className="items">{part.items}</p>
        </Panel>
      ))}
    </Chapter>
  );
}

/**
 * A chapter: its set is pinned to the screen and plays with the scroll while the panels of copy
 * pass over its left side. On phones the set stands above the copy and plays as it goes by.
 */
export function Chapter({
  id,
  theme,
  labelledBy,
  set,
  data = {},
  alt,
  bridge,
  children,
}: {
  id: string;
  theme: string;
  labelledBy: string;
  /** The effect that builds the set. */
  set: string;
  /** `data-*` values the set reads its words and numbers from. */
  data?: Record<string, string>;
  /** What the set shows, for readers who do not see it. */
  alt: string;
  /** What falls in from the chapter above: from its things into this one's. */
  bridge?: [from: string, to: string];
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`chapter set-chapter ${theme}`} data-chapter>
      {bridge ? <Bridge from={bridge[0]} to={bridge[1]} /> : null}
      <div className="stage">
        <div className="stage-set" role="img" aria-label={alt} data-dio={set} {...data} />
      </div>
      <div className="wrap panels">{children}</div>
    </section>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`panel ${className}`}>
      <div className="panel-in">{children}</div>
    </div>
  );
}

/** Things of one chapter tumbling over the border into the next (`set-bridge`). */
export function Bridge({ from, to }: { from: string; to: string }) {
  return <div className="bridge" aria-hidden data-chapter data-dio="set-bridge" data-from={from} data-to={to} />;
}

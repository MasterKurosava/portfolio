"use client";

import { useState } from "react";

/** Effects of the library that set any word; those that wait for a pointer are told to play at once. */
const EFFECTS: { name: string; trigger?: string }[] = [
  { name: "fire" },
  { name: "voxel" },
  { name: "melt", trigger: "loop" },
  { name: "neon" },
  { name: "extrude" },
  { name: "hologram" },
  { name: "inflate" },
  { name: "physics", trigger: "view" },
];

/** One word, one attribute: the visitor swaps the effect and the word, and the library draws it. */
export function Lab({ pick, word: label }: { pick: string; word: string }) {
  const [effect, setEffect] = useState(EFFECTS[0]);
  const [word, setWord] = useState("Diorama");
  const shown = word.trim() || "Diorama";
  return (
    <div className="lab">
      <div className="lab-stage">
        {/* A new element per effect and word: the old one's 3D goes with it. */}
        <p key={`${effect.name}-${shown}`} className="display lab-word" data-dio={effect.name} data-dio-trigger={effect.trigger} style={{ fontSize: `min(${(100 / Math.max(5, shown.length)) * 0.95}vw, 11.5rem)` }}>
          {shown}
        </p>
      </div>
      <p className="lab-code" aria-live="polite">
        <code>
          {"<h1 "}
          <b>{`data-dio="${effect.name}"${effect.trigger ? ` data-dio-trigger="${effect.trigger}"` : ""}`}</b>
          {`>${shown}</h1>`}
        </code>
      </p>
      <div className="lab-controls">
        <div role="group" aria-label={pick} className="lab-picks">
          {EFFECTS.map((e) => (
            <button key={e.name} type="button" aria-pressed={e === effect} onClick={() => setEffect(e)}>
              {e.name}
            </button>
          ))}
        </div>
        <label className="lab-input">
          <span>{label}</span>
          <input value={word} maxLength={12} onChange={(e) => setWord(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
      </div>
    </div>
  );
}

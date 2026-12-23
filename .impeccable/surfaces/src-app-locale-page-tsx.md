---
version: 1
slug: "src-app-locale-page-tsx"
primary_target: "src/app/[locale]/page.tsx"
related_targets: []
---

Scope: home page of kalachev.dev (ru default, en), plus case pages, /cv and 404 in the same world. Visitor mode: Experience with a Persuade job (a recruiter must write).

Audience and job: CIS recruiters on a phone between calls decide in seconds; tech leads on a laptop check depth. Action: write in Telegram, call, email, or take the CV PDF. Proof: hh.ru resume facts, three recommendations, Diorama.

History: "technical drawing" was rejected; the dark "data stream" world followed it. On 2026-12-23 the owner asked for a full redesign with complete freedom, built on Diorama with own effects. The world below replaced the stream.

## Direction contract

THESIS: The library is called Diorama, so the portfolio is a row of dioramas: every chapter is a built toy set with real light and shadows that acts out what was done there. Refuses the dark stage with one glowing accent.

OWN-WORLD: One paint colour drenches each chapter (tomato, pale coral, bottle green, lilac, yellow, sky, near-black for the library). Rounded wooden toys, one sun, shadows in the chapter's own hue. Dela Gothic One for display (the 3D letters are cut from it), Onest for text, JetBrains Mono only for code.

STORY: Seven islands become one city (Whitewill), loose blocks climb into a cube (VOTON), two stalls fight over a price (Teknolab), a product in four floors (stack), the visitor sets a word on fire (Diorama), a phone rings (contact).

FIRST VIEWPORT: The name in big standing letters on a step and the floor, Mikhail as a cardboard cut-out beside it, a toy from every chapter around; role, lead and actions stand on the floor in front.

FORM: owner gave full freedom; seed: none (own direction).

Mechanics: `src/sets/engine.ts` renders each set (`src/effects/set-*.ts`) into the element's Diorama copy; the ground colour is CSS under the canvas (`src/app/sets.css`), so the page reads without 3D. Pinned stages on wide screens, sets above the copy on phones.

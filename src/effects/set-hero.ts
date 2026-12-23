// set-hero: the first screen. The name stands on the floor as big wooden letters, dropped in one by
// one, and Mikhail stands among them as a cardboard cut-out. Around them lie small pieces of the
// chapters below: a tower, blocks, a price tag, a phone. A letter under the pointer hops.
import { ExtrudeGeometry, Shape, ShapePath, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, PlaneGeometry, Mesh, MeshStandardNodeMaterial, DoubleSide, type Group, type Object3D } from "three/webgpu";
import letters from "@/sets/letters.json";
import { play } from "@/lib/sound";
import { makeSet, mix, outBack, outCubic, seg, smooth } from "@/sets/engine";

export const intro = true;

type Glyph = { w: number; d: (string | number)[][] };
const GLYPHS = letters as unknown as Record<string, Glyph>;

function shapesOf(ch: string): Shape[] {
  const path = new ShapePath();
  for (const [type, ...n] of GLYPHS[ch]?.d ?? []) {
    const v = n as number[];
    if (type === "M") path.moveTo(v[0], v[1]);
    else if (type === "L") path.lineTo(v[0], v[1]);
    else if (type === "Q") path.quadraticCurveTo(v[0], v[1], v[2], v[3]);
    else if (type === "C") path.bezierCurveTo(v[0], v[1], v[2], v[3], v[4], v[5]);
  }
  return path.toShapes();
}

export default makeSet(
  { shadow: "#7a1200", shadowOpacity: 0.5, fov: 20, reach: 11, sun: [-7, 10.5, 12], sky: "#fff3ea", ground: "#ff7a55", fill: 2 },
  async (kit) => {
    const { scene } = kit;
    const name = (kit.element.dataset.name ?? "").toUpperCase().split(" ");

    // ── Letters ──
    const DEPTH = 0.42;
    const STEP = 1.22;
    const front = kit.mat("#fff1e6", { rough: 0.6 });
    const side = kit.mat("#ff9a78", { rough: 0.7 });
    interface Letter { pivot: Group; mesh: Mesh; x: number; row: number; i: number; hop: number }
    const all: Letter[] = [];
    const widths: number[] = [];
    let n = 0;
    name.forEach((word, row) => {
      let x = 0;
      for (const ch of word) {
        const g = GLYPHS[ch];
        if (!g) continue;
        const geometry = new ExtrudeGeometry(shapesOf(ch), { depth: DEPTH, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 7 });
        geometry.translate(-g.w / 2, 0, -DEPTH / 2);
        const mesh = kit.mesh(geometry, front);
        mesh.material = [front, side] as never;
        const pivot = kit.group(mesh);
        all.push({ pivot, mesh, x: x + g.w / 2, row, i: n++, hop: 0 });
        scene.add(pivot);
        kit.hot(mesh);
        x += g.w * 0.985;
      }
      widths[row] = x;
    });

    // ── The cut-out ──
    const map = await kit.texture("/images/standee.webp");
    const image = map.image as { width: number; height: number };
    const ratio = image.width / image.height;
    const card = kit.own(new MeshStandardNodeMaterial({ map, transparent: false, alphaTest: 0.5, roughness: 0.85, side: DoubleSide }));
    card.emissiveMap = map;
    card.emissive.set("#ffffff");
    card.emissiveIntensity = 0.16;
    const plane = kit.own(new PlaneGeometry(ratio, 1));
    plane.translate(0, 0.5, 0);
    const figure = new Mesh(plane, card);
    figure.castShadow = true;
    // Cardboard has a thickness: a few pale copies right behind the print.
    const standee = kit.group(figure);
    const board = kit.own(new MeshStandardNodeMaterial({ map, alphaTest: 0.5, roughness: 1, side: DoubleSide }));
    for (let i = 1; i <= 3; i++) {
      const back = new Mesh(plane, board);
      back.position.z = -0.009 * i;
      standee.add(back);
    }
    scene.add(standee);

    // ── Toys: a piece of every chapter ──
    const toys: { o: Object3D; x: number; z: number; s: number; r: number; tx?: number; tz?: number }[] = [];
    const toy = (o: Object3D, x: number, z: number, s = 1, r = 0, tx?: number, tz?: number) => {
      scene.add(o);
      toys.push({ o, x, z, s, r, tx, tz });
    };
    const lift = (m: Mesh, x: number, y: number, z: number) => (m.position.set(x, y, z), m);
    // Whitewill: a tower.
    const tower = kit.group(lift(kit.box(0.62, 1.5, 0.62, "#0c6a55", 0.05), 0, 0.75, 0), lift(kit.box(0.44, 0.34, 0.44, "#16a07f", 0.05), 0, 1.66, 0));
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) tower.add(lift(kit.box(0.1, 0.14, 0.03, "#ffd34d", 0.01), -0.18 + x * 0.18, 0.28 + y * 0.25, 0.315));
    // VOTON: blocks.
    const blocks = kit.group(lift(kit.box(0.6, 0.6, 0.6, "#7d5cff", 0.07), 0, 0.3, 0), lift(kit.box(0.6, 0.6, 0.6, "#b7a3ff", 0.07), 0.68, 0.3, 0.1), lift(kit.box(0.6, 0.6, 0.6, "#2a1a66", 0.07), 0.3, 0.9, 0.04));
    blocks.children[2].rotation.y = 0.35;
    // Teknolab: a coin and a cone of the market.
    const coin = lift(kit.mesh(new CylinderGeometry(0.42, 0.42, 0.13, 40), kit.mat("#ffc928", { rough: 0.35, metal: 0.1 })), 0, 0.42, 0);
    coin.rotation.x = Math.PI / 2;
    const coins = kit.group(coin);
    for (let i = 0; i < 4; i++) coins.add(lift(kit.mesh(new CylinderGeometry(0.34, 0.34, 0.1, 32), "#ffc928"), 0.85 + (i % 2) * 0.03, 0.05 + i * 0.11, 0.1));
    // Diorama: the primitives every scene starts from.
    const ball = lift(kit.mesh(new SphereGeometry(0.42, 40, 28), kit.mat("#1f6bff", { rough: 0.35 })), 0, 0.42, 0);
    const cone = lift(kit.mesh(new ConeGeometry(0.42, 0.95, 40), "#ffc928"), 0, 0.475, 0);
    const ring = lift(kit.mesh(new TorusGeometry(0.4, 0.15, 20, 44), kit.mat("#1f6bff", { rough: 0.4 })), 0, 0.15, 0);
    ring.rotation.x = Math.PI / 2;

    toy(tower, 6.0, -2.3, 1.5, -0.4, 2.75, -2.3);
    toy(blocks, 2.0, -2.6, 1.25, 0.4, -2.75, -2.1);
    toy(coins, 4.4, 1.75, 0.85, -0.3, 1.3, 1.75);
    toy(kit.group(ball), 1.15, 2.15, 0.62, 0, -1.75, 2.1);
    toy(kit.group(cone), 5.9, 0.9, 0.95, 0, 2.6, 1.75);
    toy(kit.group(ring), 2.75, 1.95, 0.75, 0, -0.35, 2.1);

    // The first word stands on a step, so the second does not hide it.
    const stair = kit.box(1, STEP, 1.1, "#ff7450", 0.05);
    scene.add(stair);

    let clock = -1;
    // Sound turned on: the letters hop one after another, each with its knock.
    let wave = -1;
    const start = () => (wave = 0);
    window.addEventListener("portfolio:sound", start);
    kit.own({ dispose: () => window.removeEventListener("portfolio:sound", start) });
    let touched: unknown = null;
    let rowScale = 1;
    let laid = "";
    let figureAt = { x: 0, z: 0, h: 1 };
    const ball0 = toys[3];

    const lay = (tall: boolean, aspect: number) => {
      const key = `${tall}|${aspect.toFixed(2)}`;
      if (key === laid) return;
      laid = key;
      const widest = Math.max(...widths);
      if (tall) {
        rowScale = 5.15 / widest;
        figureAt = { x: 0.1, z: -1.45, h: 4.9 };
      } else {
        rowScale = 8.5 / widest;
        figureAt = { x: 3.75, z: -0.1, h: 4.35 };
      }
      const step = (STEP * rowScale * widest) / 8.5;
      for (const l of all) {
        const s = rowScale;
        // The first word stands at the back, the second in front of it.
        const left = tall ? (-widths[l.row] * s) / 2 : -5.95;
        const z = tall ? (l.row === 0 ? -0.35 : 0.85) : l.row === 0 ? -0.95 : 0.75;
        l.pivot.userData.home = [left + l.x * s, z, l.row === 0 ? step : 0];
        l.pivot.scale.setScalar(s);
      }
      const span = widths[0] * rowScale + 0.5;
      stair.scale.x = span;
      stair.position.set(tall ? 0 : -5.95 + span / 2 - 0.25, step / 2, tall ? -0.42 : -1.0);
      stair.scale.y = step / STEP;
    };

    return (f) => {
      lay(f.tall, f.aspect);
      // Nothing drops while the loader covers the page.
      const covered = document.documentElement.hasAttribute("data-loading");
      if (f.reduced) clock = 9;
      else if (!covered) clock = clock < 0 ? 0 : clock + f.delta;
      const t = Math.max(0, clock);

      if (wave >= 0) wave = wave > 3 ? -1 : wave + f.delta;
      if (f.hit !== touched) {
        touched = f.hit;
        const l = all.find((o) => o.mesh === f.hit);
        if (l) play("knock", l.i / all.length);
      }
      for (const l of all) {
        const [x, z, y] = l.pivot.userData.home as [number, number, number];
        const k = seg(t, 0.1 + l.i * 0.065, 0.75 + l.i * 0.065);
        const fall = outBack(k);
        const turn = wave - l.i * 0.085;
        if (wave >= 0 && turn >= 0 && turn < f.delta) play("knock", l.i / all.length);
        const over = f.hit === l.mesh || (wave >= 0 && turn > 0 && turn < 0.16);
        l.hop += ((over ? 1 : 0) - l.hop) * (1 - Math.exp(-f.delta * (over ? 14 : 5)));
        // Leaving the screen, the letters tip back one after another.
        const tip = smooth(seg(f.p, 0.62 + (l.i % 7) * 0.02, 1));
        l.pivot.position.set(x, y + (1 - fall) * 7 + l.hop * 0.45, z);
        l.pivot.rotation.set(-tip * 1.2 + (1 - k) * 0.7, l.hop * 0.28 + (1 - k) * 0.5 * (l.i % 2 ? 1 : -1), 0);
        l.pivot.visible = k > 0;
      }

      // The cut-out is flipped up from the floor.
      const up = outBack(seg(t, 0.75, 1.55));
      standee.position.set(figureAt.x, 0, figureAt.z);
      standee.scale.setScalar(figureAt.h);
      standee.rotation.set(-(1 - up) * (Math.PI / 2) , f.px * 0.1 - 0.05 + Math.sin(f.time * 0.9) * 0.012, 0);
      standee.visible = t > 0.7;

      toys.forEach((o, i) => {
        const k = outBack(seg(t, 1.05 + i * 0.09, 1.6 + i * 0.09));
        o.o.position.set(f.tall ? (o.tx ?? o.x) : o.x, 0, f.tall ? (o.tz ?? o.z) : o.z);
        o.o.scale.setScalar(Math.max(0.0001, k * o.s * (f.tall ? 0.72 : 1)));
        o.o.rotation.y = o.r + (1 - k) * 2;
      });
      ball0.o.position.x += Math.sin(f.time * 0.7) * 0.16;
      coins.children[0].rotation.z = f.time * 1.1;
      coins.children[0].rotation.x = Math.PI / 2;

      const arrive = outCubic(seg(t, 0, 2.2));
      const go = smooth(seg(f.p, 0.5, 1));
      const far = f.tall ? 23 : mix(27, 22.6, Math.min(1, Math.max(0, (f.aspect - 1.1) / 0.6)));
      kit.aim(
        [f.px * 1.7 + mix(-3, -0.9, arrive), mix(8.5, 5.4, arrive) + f.py * 0.7 + go * 6, far],
        [0, f.tall ? 2.2 : 1.75, 0],
        f.tall ? [0, -0.05] : [0, 0.1],
      );
    };
  },
);

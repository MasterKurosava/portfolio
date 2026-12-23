// set-bridge: what falls from one chapter into the next. The element straddles the border of two
// chapters; as it scrolls by, things of the upper world tumble down and, crossing the border, turn
// into things of the lower one: parcels of the night city into blocks, blocks into fruit, fruit
// into containers, containers into embers.
import { BoxGeometry, ConeGeometry, IcosahedronGeometry, SphereGeometry, type Mesh, type Object3D } from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { BufferGeometry } from "three/webgpu";
import { type Kit, clamp01, makeSet, mix, outBack, seeded } from "@/sets/engine";

const THINGS: Record<string, { colors: string[]; make: (kit: Kit, color: string) => Object3D }> = {
  house: {
    colors: ["#0f7a62", "#36a888", "#a8ecd6"],
    make: (kit, c) => {
      const roof = kit.mesh(new ConeGeometry(0.62, 0.5, 4), "#ffd34d");
      roof.position.y = 0.65;
      roof.rotation.y = Math.PI / 4;
      return kit.group(kit.box(0.8, 0.8, 0.8, c, 0.05), roof);
    },
  },
  parcel: { colors: ["#ffd34d", "#ffe07d"], make: (kit, c) => kit.mesh(new BoxGeometry(0.62, 0.62, 0.62), kit.mat(c, { glow: "#6b4a00" })) },
  block: { colors: ["#ffffff", "#5b36e8", "#7d5cff", "#2a1a66"], make: (kit, c) => kit.mesh(new RoundedBoxGeometry(0.9, 0.9, 0.9, 4, 0.12) as unknown as BufferGeometry, kit.mat(c, { rough: 0.42 })) },
  fruit: {
    colors: ["#ff7a1a", "#3aa655", "#d9263f"],
    make: (kit, c) => {
      const stem = kit.box(0.07, 0.24, 0.07, "#4d2e00", 0.02);
      stem.position.y = 0.5;
      return kit.group(kit.mesh(new SphereGeometry(0.46, 28, 20), kit.mat(c, { rough: 0.4 })), stem);
    },
  },
  crate: { colors: ["#ff5a36", "#0a3fc4", "#ffffff", "#36a888"], make: (kit, c) => kit.box(1.25, 0.68, 0.78, c, 0.05) },
  ember: { colors: ["#ff7a5b", "#ffb347", "#ff5a36"], make: (kit, c) => kit.mesh(new IcosahedronGeometry(0.36, 0), kit.mat(c, { glow: "#c22d0a" })) },
};

/** Distance at which the stage is ten units tall. */
const FAR = 5 / Math.tan((10 * Math.PI) / 180);

export default makeSet({ shadow: "#000000", floor: false, fov: 20, reach: 8, sun: [-6, 9, 12], fill: 2, ground: "#b9a8a0" }, (kit) => {
  const from = THINGS[kit.element.dataset.from ?? ""] ?? THINGS.block;
  const to = THINGS[kit.element.dataset.to ?? ""] ?? THINGS.block;
  /** The chapter below opens with its heading close to the border. */
  const heading = kit.element.dataset.to === "ember";
  const random = seeded(91);
  const count = window.innerWidth < 768 ? 7 : 15;
  const things = Array.from({ length: count }, (_, i) => {
    const before = from.make(kit, from.colors[i % from.colors.length]);
    const after = to.make(kit, to.colors[i % to.colors.length]);
    kit.scene.add(before, after);
    for (const o of [before, after]) o.traverse((m) => ((m as Mesh).castShadow = false));
    // Spread over the width, a little denser to the right, where the sets stand.
    return { before, after, x: ((i + 0.15 + random() * 0.7) / count) ** 0.8 * 2 - 1, z: random() * 3 - 1.5, wait: random() * 0.42, size: 0.5 + random() * 0.55, a: random() * 6, b: random() * 6 };
  });
  return (f) => {
    const wide = 5 * f.aspect;
    for (const o of things) {
      const t = clamp01((f.p * 1.3 - 0.1 - o.wait * 0.75) / 0.72);
      // One unit is 11% of the screen height. Text and buttons stand on the left (on phones, right
      // above the border), so there things keep to the empty strip around the border.
      const left = o.x < 0.12;
      const top = f.tall ? 1.1 : left ? 2.5 : 4.6;
      const bottom = heading && (left || f.tall) ? (f.tall ? 0.4 : 0.9) : left && !f.tall ? 2.5 : 4.6;
      const y = mix(top, -bottom, t);
      const ends = Math.min(1, t * 9, (1 - t) * 9);
      const size = f.reduced || ends <= 0 ? 0 : o.size * ends * (f.tall ? 0.75 : 1);
      // The change: the old thing shrinks into the border, the new one pops out of it.
      const old = clamp01(y / 0.55);
      const fresh = y < 0 ? outBack(clamp01(-y / 0.75)) : 0;
      for (const [thing, k] of [[o.before, old], [o.after, fresh]] as const) {
        thing.visible = size * k > 0.01;
        thing.position.set(o.x * wide * 0.96, y, o.z);
        thing.rotation.set(o.a + t * 5, o.b + t * 3.4, t * 2);
        thing.scale.setScalar(Math.max(0.001, size * k));
      }
    }
    kit.aim([0, 0, FAR], [0, 0, 0]);
  };
});

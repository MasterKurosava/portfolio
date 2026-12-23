// set-tower: the Whitewill page. Seven crooked floors, one per old catalog, line up into one house;
// its front is put together from ready blocks, like the object pages; two lifts run side by side,
// the old loading time and the new one; then evening comes and the listings fly in at the windows.
import { Color, CylinderGeometry, InstancedMesh, BoxGeometry, Matrix4, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, PlaneGeometry, Vector3, type Group } from "three/webgpu";
import { clamp01, makeSet, mix, outBack, seeded, seg, smooth } from "@/sets/engine";
import { play } from "@/lib/sound";

const H = 0.86;
const W = 3.1;
const D = 2.3;
const FLOORS = 7;
const PAINT = ["#ff7a5b", "#ffc928", "#a4d4ff", "#b9a6ff", "#ff9a78", "#66cfae", "#fff1e6"];

export default makeSet(
  { shadow: "#01251c", shadowOpacity: 0.55, fov: 21, reach: 9.5, sun: [-7, 12, 10], sky: "#d8fff2", ground: "#0a5846", fill: 1.6, sunPower: 2.8 },
  (kit) => {
    const { scene, sun, sky, chapter } = kit;
    const [slow, fast] = (kit.element.dataset.times ?? "10–15|2–4").split("|");
    const day = new Color("#0a5846");
    const dusk = new Color("#04231c");
    const ground = new Color();
    let painted = -1;
    const narrow = window.matchMedia("(max-width: 767px)");
    let told = 0;
    kit.own({ dispose: () => chapter.style.removeProperty("--ground") });

    const base = kit.mesh(new CylinderGeometry(4.2, 4.2, 0.4, 6), kit.mat("#12806a", { rough: 0.9 }));
    base.position.y = 0.2;
    scene.add(base);

    // ── Floors ──
    const random = seeded(17);
    const glass = kit.own(new MeshStandardNodeMaterial({ color: "#0d4a3b", roughness: 0.35 }));
    glass.emissive = new Color("#ffb020");
    const one = new Color("#dff7ec");
    const floors = PAINT.map((c, i) => {
      const paint = new Color(c);
      const wall = kit.own(new MeshStandardNodeMaterial({ color: paint, roughness: 0.75 }));
      const slab = kit.box(W, H * 0.96, D, wall, 0.07);
      const g: Group = kit.group(slab);
      for (let w = 0; w < 3; w++) {
        const side = kit.box(0.05, 0.42, 0.42, glass, 0.02);
        side.position.set(W / 2, 0.02, -0.7 + w * 0.7);
        g.add(side);
      }
      scene.add(g);
      return { g, wall, paint, x: (random() - 0.5) * 2.5, z: (random() - 0.5) * 1.3, r: (random() - 0.5) * 1.1, i, set: false };
    });

    // ── The front: ready blocks of an object page ──
    const parts: { o: Group; x: number; y: number; from: Vector3; at: number; set: boolean }[] = [];
    const add = (o: Group, x: number, y: number) => {
      scene.add(o);
      parts.push({ o, x, y, from: new Vector3(x * 2.1 + (random() - 0.5) * 3, y + 1 + random() * 2.5, 6 + random() * 3), at: random(), set: false });
    };
    for (let f = 1; f < FLOORS; f++)
      for (let c = 0; c < 3; c++) {
        const x = (c - 1) * 0.98;
        const y = f * H + H / 2;
        const kind = (f * 2 + c) % 4;
        const frame = kit.box(0.72, 0.62, 0.1, "#ffffff", 0.04);
        const pane = kit.box(0.58, 0.48, 0.12, glass, 0.02);
        const o = kit.group(frame, pane);
        if (kind === 1) {
          const rail = kit.box(0.86, 0.24, 0.36, "#ff5a36", 0.05);
          rail.position.set(0, -0.24, 0.18);
          o.add(rail);
        } else if (kind === 3) {
          const shade = kit.box(0.8, 0.09, 0.34, "#ffc928", 0.03);
          shade.position.set(0, 0.34, 0.15);
          shade.rotation.x = 0.35;
          o.add(shade);
        }
        add(o, x, y);
      }
    const door = kit.group(kit.box(0.8, 0.72, 0.12, "#0a3fc4", 0.05));
    add(door, 0, H * 0.44);
    for (const x of [-1, 1]) add(kit.group(kit.box(0.76, 0.5, 0.1, "#ffffff", 0.04), kit.box(0.64, 0.38, 0.12, glass, 0.02)), x, H * 0.5);

    // ── Lifts: the old time and the new one ──
    const TOP = FLOORS * H;
    const lift = (x: number, color: string, label: string, seconds: number) => {
      const rail = kit.box(0.12, TOP + 0.5, 0.12, "#04231c", 0.03);
      rail.position.set(x, 0.4 + TOP / 2, 0.55);
      const cabin = kit.box(0.78, 0.74, 0.7, color, 0.1);
      const art = kit.canvas(512, 224, (c) => {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(0, 0, 512, 224, 60);
        c.fill();
        c.fillStyle = color === "#ffc928" ? "#2a1700" : "#ffffff";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = `400 104px ${kit.face}`;
        c.fillText(label, 256, 120);
      });
      const sign = new Mesh(kit.own(new PlaneGeometry(1.55, 0.68)), kit.own(new MeshStandardNodeMaterial({ map: art.map, alphaTest: 0.5, roughness: 0.7 })));
      const g = kit.group(rail, cabin, sign);
      scene.add(g);
      return { g, cabin, sign, x, seconds, high: false };
    };
    const lifts = [lift(-2.55, "#8a5a4a", slow, 12.5), lift(2.55, "#ffc928", fast, 3)];

    // ── Listings ──
    const COUNT = kit.low ? 24 : 54;
    const parcels = new InstancedMesh(kit.own(new BoxGeometry(0.2, 0.2, 0.2)), kit.own(new MeshBasicNodeMaterial({ color: "#ffd34d" })), COUNT);
    parcels.frustumCulled = false;
    scene.add(parcels);
    const runs = Array.from({ length: COUNT }, (_, i) => ({ t: random(), v: 0.16 + random() * 0.14, to: parts[i % 18], x: 3 + random() * 6, y: 2 + random() * 6, z: 5 + random() * 4 }));
    const m4 = new Matrix4();
    const v = new Vector3();

    // ── Crane: releases go on ──
    const mast = kit.box(0.16, 1.7, 0.16, "#ff5a36", 0.03);
    mast.position.y = 0.85;
    const arm = kit.box(3.2, 0.14, 0.14, "#ff5a36", 0.03);
    arm.position.set(0.75, 1.65, 0);
    const rope = kit.box(0.04, 0.8, 0.04, "#04231c", 0.01);
    rope.position.set(2, 1.2, 0);
    const load = kit.box(0.5, 0.36, 0.4, "#a4d4ff", 0.05);
    load.position.set(2, 0.72, 0);
    const crane = kit.group(mast, arm, rope, load);
    scene.add(crane);

    return (f) => {
      // The copy has six panels beside the set. On phones the set stands above the copy, already on
      // the first screen, so there it tells the story by itself, once.
      if (f.enter > 0.6) told += Math.min(f.delta, 0.05);
      const p = narrow.matches ? clamp01((told - 0.8) / 11) : f.p;
      const join = f.reduced ? 1 : seg(p, 0.06, 0.24);
      const front = f.reduced ? 1 : seg(p, 0.27, 0.42);
      const race = f.reduced ? 1 : smooth(seg(p, 0.46, 0.56));
      const night = f.reduced ? 0.6 : smooth(seg(p, 0.68, 0.8));
      const build = f.reduced ? 1 : outBack(seg(p, 0.86, 0.97));
      sun.intensity = mix(2.8, 0.5, night);
      sky.intensity = mix(1.6, 0.6, night);
      glass.emissiveIntensity = mix(0.02, 1.3, night);
      const shade = Math.round(night * 40);
      if (shade !== painted) {
        painted = shade;
        chapter.style.setProperty("--ground", `#${ground.lerpColors(day, dusk, shade / 40).getHexString()}`);
      }
      for (const o of floors) {
        const land = f.reduced ? 1 : outBack(seg(f.enter, 0.2 + o.i * 0.05, 0.5 + o.i * 0.05));
        const k = outBack(seg(join, o.i * 0.09, 0.42 + o.i * 0.09));
        if (k >= 1 !== o.set) {
          o.set = k >= 1;
          if (o.set) play("knock", o.i / FLOORS);
        }
        const bob = f.reduced ? 0 : Math.sin(f.time * 1.2 + o.i) * 0.05 * (1 - Math.min(1, k));
        o.g.position.set(mix(o.x, 0, k), 0.4 + (o.i + 0.5) * H + (1 - Math.min(1, k)) * o.i * 0.16 + bob + (1 - land) * 7, mix(o.z, 0, k));
        o.g.rotation.y = mix(o.r, 0, k);
        o.wall.color.lerpColors(o.paint, one, smooth(seg(join, 0.55, 1)));
      }
      for (const o of parts) {
        const k = seg(front, o.at * 0.6, o.at * 0.6 + 0.4);
        if (k >= 1 !== o.set) {
          o.set = k >= 1;
          if (o.set) play("clack", o.at);
        }
        const e = smooth(k);
        o.o.visible = k > 0.001;
        o.o.position.set(mix(o.from.x, o.x, e), mix(o.from.y, o.y + 0.4, e), mix(o.from.z, D / 2 + 0.02, e));
        o.o.rotation.set((1 - e) * 2, (1 - e) * 1.5, 0);
        o.o.scale.setScalar(Math.max(0.001, Math.min(1, k * 5)));
      }
      for (const l of lifts) {
        // Up at its own pace, a short stop at the top, and again from below.
        const at = (f.reduced ? l.seconds * 0.5 : f.time) % (l.seconds + 1);
        const up = Math.min(1, at / l.seconds);
        if (up >= 1 !== l.high) {
          l.high = up >= 1;
          if (l.high && race > 0.9) play("chime", l.x > 0 ? 1 : 0);
        }
        l.g.visible = race > 0.01;
        l.g.scale.y = Math.max(0.001, race);
        l.cabin.position.set(l.x, 0.8 + up * (TOP - 0.7), 0.75);
        l.sign.position.set(l.x, 0.8 + up * (TOP - 0.7) + 0.78, 1.0);
      }
      for (let i = 0; i < COUNT; i++) {
        const r = runs[i];
        const k = (r.t + f.time * r.v) % 1;
        const on = !f.reduced && night > i / COUNT ? Math.min(1, k * 8, (1 - k) * 8) : 0;
        const e = k * k * (3 - 2 * k);
        v.set(mix(r.x, r.to.x, e), mix(r.y, r.to.y + 0.4, e) + Math.sin(k * Math.PI) * 0.8, mix(r.z, D / 2, e));
        m4.makeRotationY(f.time * 2 + i).setPosition(v);
        m4.scale(v.setScalar(Math.max(0.0001, on)));
        parcels.setMatrixAt(i, m4);
      }
      parcels.instanceMatrix.needsUpdate = true;
      crane.position.set(0, 0.4 + TOP, 0);
      crane.scale.setScalar(Math.max(0.001, build));
      crane.rotation.y = f.reduced ? 0.4 : Math.sin(f.time * 0.5) * 0.9;
      const a = -0.42 + p * 0.62 + f.px * 0.14;
      const near = f.tall ? 38 : 29;
      kit.aim([Math.sin(a) * near, 7.6 + f.py * 1.2, Math.cos(a) * near], [0, 3.75, 0], f.tall ? [0, 0] : [0.22, 0]);
    };
  },
);

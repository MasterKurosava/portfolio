// set-city: Whitewill. Seven catalogs were seven separate sites: seven islands, each with its own
// buildings and its market's name on a sign. As the chapter scrolls they slide together into one
// city, evening falls, the windows light and the listings of the sync fly in.
import { attribute, floor, fract, hash, mix as tmix, step, uniform, vec2, vec3 } from "three/tsl";
import type { Node } from "three/webgpu";
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, PlaneGeometry, Vector3, type Group } from "three/webgpu";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { play } from "@/lib/sound";
import { makeSet, mix, outBack, seeded, seg, smooth } from "@/sets/engine";

const R = 1.72;
/** Honeycomb places of the seven islands once they are one city. */
const HEX = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)].map((v) => v * R * Math.sqrt(3) * 1.012))] as [number, number][];
const TINTS = ["#e9fff7", "#a8ecd6", "#66cfae", "#36a888", "#d9f7ec", "#8fdcc4", "#4fbd9b"];

export default makeSet(
  { shadow: "#01251c", shadowOpacity: 0.55, fov: 22, reach: 11, sun: [-9, 13, 6], sky: "#d8fff2", ground: "#0a5846", fill: 1.5, sunPower: 2.7 },
  (kit) => {
    const { scene, sun, sky, chapter } = kit;
    const day = new Color("#0a5846");
    const dusk = new Color("#04231c");
    const ground = new Color();
    let painted = -1;
    let whole = false;
    kit.own({ dispose: () => chapter.style.removeProperty("--ground") });
    const names = (kit.element.dataset.markets ?? "").split("|");
    const light = uniform(0);

    const stone = kit.own(new MeshStandardNodeMaterial({ roughness: 0.8 }));
    {
      const tint = attribute("tint", "vec3") as unknown as Node<"vec3">;
      const win = attribute("win", "vec3") as unknown as Node<"vec3">;
      const cell = win.xy.mul(vec2(5.2, 4.4));
      const at = fract(cell);
      const pane = step(0.24, at.x).mul(step(at.x, 0.76)).mul(step(0.26, at.y)).mul(step(at.y, 0.78)).mul(step(0, win.x));
      const id = floor(cell);
      const chance = hash(id.x.mul(17.3).add(id.y.mul(131.7)).add(win.z.mul(977)));
      const on = step(chance, light.mul(0.78));
      stone.colorNode = tmix(tint, tmix(tint.mul(0.42), vec3(0.9, 0.62, 0.16), on), pane);
      stone.emissiveNode = vec3(1, 0.62, 0.13).mul(pane).mul(on).mul(light.mul(1.15).add(0.15)) as never;
    }

    /** A box or a drum with its colour, and window coordinates in world units on the walls. */
    const part = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, seed: number, round = false): BufferGeometry => {
      const g = (round ? new CylinderGeometry(w / 2, w / 2, h, 28) : new BoxGeometry(w, h, d)) as BufferGeometry;
      const n = g.attributes.position.count;
      const c = new Color(color);
      const tint = new Float32Array(n * 3);
      const win = new Float32Array(n * 3);
      const normal = g.attributes.normal;
      const uv = g.attributes.uv;
      for (let i = 0; i < n; i++) {
        tint.set([c.r, c.g, c.b], i * 3);
        const wall = Math.abs(normal.getY(i)) < 0.5 && h > 0.3;
        const across = round ? Math.PI * w : Math.abs(normal.getX(i)) > 0.5 ? d : w;
        win.set(wall ? [uv.getX(i) * across, uv.getY(i) * h, seed] : [-9, 0, seed], i * 3);
      }
      g.setAttribute("tint", new BufferAttribute(tint, 3));
      g.setAttribute("win", new BufferAttribute(win, 3));
      g.translate(x, y + h / 2, z);
      return g;
    };

    const islands: { g: Group; sign: Group; from: [number, number]; to: [number, number]; i: number }[] = [];
    HEX.forEach((to, i) => {
      const random = seeded(41 + i * 13);
      const tint = TINTS[i % TINTS.length];
      const parts: BufferGeometry[] = [];
      const spots: [number, number][] = [];
      for (let tries = 0; spots.length < 11 && tries < 400; tries++) {
        const a = random() * Math.PI * 2;
        const r = Math.sqrt(random()) * (R - 0.42);
        const s: [number, number] = [Math.cos(a) * r, Math.sin(a) * r];
        // The front edge is left free for the sign.
        if (s[1] > R * 0.52 && Math.abs(s[0]) < 0.8) continue;
        if (spots.every((o) => Math.hypot(o[0] - s[0], o[1] - s[1]) > 0.62)) spots.push(s);
      }
      spots.forEach(([x, z], j) => {
        const tall = (1 - Math.hypot(x, z) / R) * (i === 0 ? 3 : 1.75) + 0.45 + random() * 0.75;
        const w = 0.36 + random() * 0.16;
        const color = TINTS[(i + (j % 3)) % TINTS.length];
        const seed = i * 20 + j;
        const kind = random();
        if (kind < 0.2) {
          parts.push(part(w, tall, w, x, 0, z, color, seed, true), part(w * 0.6, 0.12, w, x, tall, z, tint, seed, true));
        } else if (kind < 0.62) {
          parts.push(part(w, tall * 0.68, w, x, 0, z, color, seed), part(w * 0.7, tall * 0.32, w * 0.7, x, tall * 0.68, z, color, seed + 0.5));
        } else {
          parts.push(part(w, tall, w, x, 0, z, color, seed), part(w * 0.3, 0.12, w * 0.3, x + w * 0.15, tall, z, tint, seed));
        }
      });
      const merged = kit.own(mergeGeometries(parts.map((g) => g.toNonIndexed())) as BufferGeometry);
      for (const g of parts) g.dispose();
      const town = kit.mesh(merged, stone);
      town.position.y = 0.36;
      const base = kit.mesh(new CylinderGeometry(R, R, 0.36, 6), kit.mat("#12806a", { rough: 0.9 }));
      base.position.y = 0.18;

      // The sign with the market's name, on a post at the front edge.
      const board = kit.canvas(640, 160, (g) => {
        g.fillStyle = "#ffd34d";
        g.beginPath();
        g.roundRect(0, 0, 640, 160, 36);
        g.fill();
        g.fillStyle = "#06271f";
        g.textAlign = "center";
        g.textBaseline = "middle";
        let size = 88;
        const text = names[i] ?? "";
        do g.font = `400 ${size}px ${kit.face}`;
        while (g.measureText(text).width > 570 && (size -= 4) > 30);
        g.fillText(text, 320, 86);
      });
      const face = new Mesh(kit.own(new PlaneGeometry(1.72, 0.43)), kit.own(new MeshStandardNodeMaterial({ map: board.map, transparent: true, roughness: 0.7, alphaTest: 0.5 })));
      face.position.set(0, 0.62, 0.03);
      const back = kit.box(1.66, 0.38, 0.05, "#c99a12", 0.02);
      back.position.set(0, 0.62, 0);
      const post = kit.box(0.07, 0.5, 0.07, "#06271f", 0.02);
      post.position.y = 0.24;
      const sign = kit.group(face, back, post);
      sign.position.set(0, 0.36, R * 0.74);

      const g = kit.group(base, town, sign);
      scene.add(g);
      const spread = i === 0 ? 0 : 1.72;
      islands.push({ g, sign, from: [to[0] * spread, to[1] * spread], to, i });
    });

    // Listings: gold parcels that fly in over the roofs and drop into the city.
    const COUNT = kit.low ? 40 : 80;
    const gold = kit.own(new MeshBasicNodeMaterial({ color: "#ffd34d" }));
    const parcels = new InstancedMesh(kit.own(new BoxGeometry(0.13, 0.13, 0.13)), gold, COUNT);
    parcels.frustumCulled = false;
    scene.add(parcels);
    const random = seeded(7);
    const runs = Array.from({ length: COUNT }, () => ({ t: random(), v: 0.1 + random() * 0.09, x: (random() - 0.5) * 6.4, z: (random() - 0.5) * 6.4, a: -1.5 + random() * 2.1, h: 3.4 + random() * 3 }));
    const m4 = new Matrix4();
    const v = new Vector3();

    return (f) => {
      const join = smooth(seg(f.p, f.tall ? 0.7 : 0.08, f.tall ? 0.88 : 0.28));
      const night = smooth(seg(f.p, f.tall ? 0.84 : 0.42, f.tall ? 0.98 : 0.6));
      light.value = f.reduced ? 1 : mix(0.12, 1, night);
      sun.intensity = mix(2.7, 0.35, night);
      sky.intensity = mix(1.5, 0.5, night);
      // The ground is CSS: evening falls on it in a few dozen steps, not on every frame.
      const shade = Math.round(night * 40);
      if (shade !== painted) {
        painted = shade;
        chapter.style.setProperty("--ground", `#${ground.lerpColors(day, dusk, shade / 40).getHexString()}`);
      }
      if (join > 0.97 !== whole) {
        whole = join > 0.97;
        if (whole) play("whoosh");
      }
      if (night > 0.3 && !f.reduced && Math.random() < f.delta * 4) play("chime", Math.random());
      for (const o of islands) {
        const rise = f.reduced ? 1 : outBack(seg(f.enter, 0.25 + o.i * 0.06, 0.62 + o.i * 0.06));
        const bob = f.reduced ? 0 : Math.sin(f.time * 1.1 + o.i * 1.9) * 0.1 * (1 - join);
        o.g.position.set(mix(o.from[0], o.to[0], join), (1 - rise) * -4 + bob + (1 - join) * 0.22, mix(o.from[1], o.to[1], join));
        const turn = (1 - join) * (o.i % 2 ? 0.16 : -0.14);
        o.g.rotation.y = turn;
        o.sign.scale.setScalar(Math.max(0.0001, 1 - smooth(join * 1.4)));
        o.g.visible = rise > 0.02;
      }
      for (let i = 0; i < COUNT; i++) {
        const r = runs[i];
        const k = (r.t + f.time * r.v) % 1;
        const on = night > i / COUNT && !f.reduced ? Math.min(1, k * 8) * (1 - seg(k, 0.93, 1)) : 0;
        const far = (1 - k) ** 1.6 * 10;
        v.set(r.x + Math.cos(r.a) * far, 0.7 + Math.sin(Math.min(1, k * 1.05) * Math.PI) * r.h * 0.9, r.z + Math.sin(r.a) * far);
        m4.makeRotationY(f.time * 2 + i).setPosition(v);
        m4.scale(v.setScalar(Math.max(0.0001, on)));
        parcels.setMatrixAt(i, m4);
      }
      parcels.instanceMatrix.needsUpdate = true;

      const orbit = -0.35 + f.p * 0.75 + f.px * 0.12;
      const near = mix(f.tall ? 52 : 37, f.tall ? 40 : 26.5, join);
      const high = mix(17, 9.5, night) + f.py * 1.2;
      kit.aim([Math.sin(orbit) * near, high, Math.cos(orbit) * near], [0, mix(0.4, 1.3, night), 0], f.tall ? [0, 0] : [0.23, 0]);
    };
  },
);

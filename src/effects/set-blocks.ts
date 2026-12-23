// set-blocks: VOTON, a product built from nothing. Loose blocks lie on the floor and climb into one
// cube as the chapter scrolls; once it stands, updates run through it from block to block.
import { Color, InstancedMesh, Matrix4, Quaternion, Euler, Vector3 } from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MeshStandardNodeMaterial } from "three/webgpu";
import type { BufferGeometry } from "three/webgpu";
import { play } from "@/lib/sound";
import { makeSet, mix, outBack, outCubic, seeded, seg, smooth } from "@/sets/engine";

const N = 4;
const STEP = 0.98;

export default makeSet(
  { shadow: "#24106e", shadowOpacity: 0.45, fov: 22, reach: 10, sun: [-8, 14, 8], sky: "#ffffff", ground: "#8f78f0", fill: 1.9 },
  (kit) => {
    const { scene } = kit;
    const random = seeded(23);
    const material = kit.own(new MeshStandardNodeMaterial({ roughness: 0.42 }));
    const mesh = new InstancedMesh(kit.own(new RoundedBoxGeometry(0.92, 0.92, 0.92, 4, 0.12) as unknown as BufferGeometry), material, N ** 3);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);

    const PAINT = ["#ffffff", "#f1ecff", "#5b36e8", "#7d5cff", "#2a1a66"].map((c) => new Color(c));
    const hotPaint = new Color("#ff5a36");
    // Where they lie at first: apart on the floor in a ring, some of them stacked on another.
    const ground: [number, number][] = [];
    for (let tries = 0; ground.length < 40 && tries < 6000; tries++) {
      const a = random() * Math.PI * 2;
      const r = 1.2 + Math.sqrt(random()) * 4.3;
      const s: [number, number] = [Math.cos(a) * r, Math.sin(a) * r];
      if (ground.every((o) => Math.hypot(o[0] - s[0], o[1] - s[1]) > 1.32)) ground.push(s);
    }
    const blocks: { home: Vector3; loose: Vector3; spin: Euler; order: number; paint: Color; seed: number; set: boolean }[] = [];
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++)
        for (let x = 0; x < N; x++) {
          const n = blocks.length;
          const [lx, lz] = ground[n % ground.length];
          const level = Math.floor(n / ground.length);
          blocks.push({
            home: new Vector3((x - (N - 1) / 2) * STEP, 0.5 + y * STEP, (z - (N - 1) / 2) * STEP),
            loose: new Vector3(lx, 0.46 + level * 0.93, lz),
            spin: new Euler(0, random() * 3, 0),
            order: (y + random() * 0.6) / N,
            paint: PAINT[Math.floor(random() ** 1.3 * PAINT.length)],
            seed: random(),
            set: false,
          });
        }
    const m4 = new Matrix4();
    const q = new Quaternion();
    const e = new Euler();
    const at = new Vector3();
    const size = new Vector3();
    const paint = new Color();
    const middle = new Vector3(0, 0.5 + ((N - 1) / 2) * STEP, 0);

    return (f) => {
      const build = f.reduced ? 1 : f.tall ? seg(f.p, 0.2, 0.62) : seg(f.p, 0.06, 0.72);
      const alive = f.reduced ? 0 : smooth(seg(build, 0.9, 1));
      blocks.forEach((b, i) => {
        const k = seg(build, b.order * 0.72, b.order * 0.72 + 0.28);
        const move = smooth(k);
        if (k >= 1 !== b.set) {
          b.set = k >= 1;
          if (b.set) play("knock", b.order);
        }
        const drop = f.reduced ? 1 : outCubic(seg(f.enter, 0.2 + b.seed * 0.4, 0.55 + b.seed * 0.4));
        at.lerpVectors(b.loose, b.home, move);
        at.y += Math.sin(move * Math.PI) * 2.6 + (1 - drop) * 7;
        // Data coming in: a wave from one corner, every block it passes jumps out and lights up.
        const phase = (f.time * 0.42 + 10 - (b.home.x + b.home.y * 0.8 + b.home.z) * 0.07) % 1;
        const wave = Math.exp(-(((phase - 0.5) / 0.07) ** 2)) * alive * (b.seed > 0.45 ? 1 : 0.25);
        at.addScaledVector(size.copy(b.home).sub(middle), wave * 0.2);
        e.set(move * Math.PI * (b.seed > 0.5 ? 1 : -1), b.spin.y * (1 - move), 0);
        if (k >= 1) e.set(0, 0, 0);
        q.setFromEuler(e);
        size.setScalar(mix(0.9, 1, outBack(k)));
        mesh.setMatrixAt(i, m4.compose(at, q, size));
        mesh.setColorAt(i, paint.copy(b.paint).lerp(hotPaint, Math.min(1, wave * 1.5)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      const turn = 0.62 + f.p * 0.9 + f.px * 0.2 + (f.reduced ? 0 : Math.sin(f.time * 0.25) * 0.08);
      const near = f.tall ? 34 : mix(31, 23, smooth(build));
      kit.aim([Math.sin(turn) * near, 10.5 + f.py * 1.4, Math.cos(turn) * near], [0, 1.75, 0], f.tall ? [0, 0] : [mix(0.25, 0.21, smooth(build)), 0]);
    };
  },
);

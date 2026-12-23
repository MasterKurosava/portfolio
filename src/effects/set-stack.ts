// set-stack: a product in four floors, the interface on top and the pipeline at the bottom. The
// floors come apart as the section opens; the one being read slides out of the pile.
import { CylinderGeometry, type Group, type Mesh, type Object3D } from "three/webgpu";
import { play } from "@/lib/sound";
import { makeSet, mix, outBack, seg, smooth } from "@/sets/engine";

const W = 5.4;
const D = 3.7;

export default makeSet(
  { shadow: "#0a2f5e", shadowOpacity: 0.42, fov: 21, reach: 11, sun: [-8, 16, 9], sky: "#ffffff", ground: "#7ab4ea", fill: 1.9 },
  (kit) => {
    const { scene } = kit;
    const spin: { o: Object3D; f: (o: Object3D, t: number) => void }[] = [];
    const floor = (color: string): { g: Group; put(m: Mesh, x: number, y: number, z: number): Mesh } => {
      const slab = kit.box(W, 0.3, D, color, 0.13);
      slab.position.y = 0.15;
      const g = kit.group(slab);
      scene.add(g);
      return { g, put: (m, x, y, z) => (m.position.set(x, 0.3 + y, z), g.add(m), m) };
    };

    // Interface: a browser window standing up, cards and controls.
    const ui = floor("#ff5a36");
    ui.put(kit.box(2.7, 1.75, 0.16, "#ffffff", 0.08), -0.75, 0.9, -0.75);
    ui.put(kit.box(2.7, 0.28, 0.2, "#260800", 0.08), -0.75, 1.64, -0.75);
    ["#ff5a36", "#ffc928", "#36a888"].forEach((c, i) => ui.put(kit.box(0.12, 0.12, 0.08, c, 0.05), -1.93 + i * 0.2, 1.64, -0.64));
    for (let i = 0; i < 3; i++) {
      ui.put(kit.box(0.72, 0.62, 0.1, ["#a4d4ff", "#ffc928", "#b9a6ff"][i], 0.05), -1.6 + i * 0.85, 0.98, -0.63);
      ui.put(kit.box(0.72, 0.1, 0.08, "#c9d6e4", 0.03), -1.6 + i * 0.85, 0.5, -0.64);
    }
    ui.put(kit.box(0.95, 1.55, 0.14, "#260800", 0.1), 1.6, 0.8, -0.35);
    ui.put(kit.box(0.8, 1.3, 0.06, "#ffffff", 0.05), 1.6, 0.82, -0.26);
    ui.put(kit.box(0.6, 0.4, 0.05, "#ff5a36", 0.04), 1.6, 1.12, -0.22);
    ui.put(kit.box(0.6, 0.14, 0.05, "#0a3fc4", 0.05), 1.6, 0.42, -0.22);
    ui.put(kit.box(1.7, 0.16, 0.5, "#fff1e6", 0.08), -1.1, 0.08, 0.95);
    const knob = ui.put(kit.box(0.42, 0.3, 0.42, "#0a3fc4", 0.12), -1.6, 0.2, 0.95);
    spin.push({ o: knob, f: (o, t) => (o.position.x = -1.1 + Math.sin(t * 1.3) * 0.55) });

    // Server: racks with lights, and jobs that ride along the queue.
    const server = floor("#0a3fc4");
    for (let i = 0; i < 3; i++) {
      const x = -1.75 + i * 1.12;
      server.put(kit.box(0.92, 1.7, 0.9, "#e9f2ff", 0.07), x, 0.85, -0.7);
      for (let r = 0; r < 5; r++) {
        server.put(kit.box(0.74, 0.2, 0.05, "#06213d", 0.02), x, 0.3 + r * 0.29, -0.23);
        const led = server.put(kit.box(0.08, 0.08, 0.05, kit.mat("#7dffcf", { glow: "#29e6a0" }), 0.02), x + 0.26, 0.3 + r * 0.29, -0.19);
        const s = i * 5 + r;
        spin.push({ o: led, f: (o, t) => o.scale.setScalar(Math.sin(t * (2 + (s % 4)) + s * 1.7) > -0.2 ? 1 : 0.01) });
      }
    }
    server.put(kit.box(4.6, 0.1, 0.62, "#06213d", 0.05), 0, 0.05, 1.05);
    for (let i = 0; i < 5; i++) {
      const job = server.put(kit.box(0.4, 0.36, 0.4, i % 2 ? "#ffc928" : "#ff5a36", 0.06), 0, 0.28, 1.05);
      spin.push({
        o: job,
        f: (o, t) => {
          const k = (i / 5 + t * 0.09) % 1;
          o.position.x = -2.2 + k * 4.4;
          o.scale.setScalar(Math.max(0.001, Math.min(1, k * 12, (1 - k) * 12)));
        },
      });
    }
    server.put(kit.box(0.95, 1.05, 0.95, "#ff5a36", 0.08), 1.75, 0.53, -0.7);

    // Data: the drums of a database and tables beside them.
    const data = floor("#ffc928");
    const drum = (x: number, z: number, r: number, n: number, color: string) => {
      for (let i = 0; i < n; i++) data.put(kit.mesh(new CylinderGeometry(r, r, 0.36, 44), color), x, 0.19 + i * 0.44, z);
      for (let i = 0; i < n - 1; i++) data.put(kit.mesh(new CylinderGeometry(r * 0.9, r * 0.9, 0.12, 36), "#06213d"), x, 0.41 + i * 0.44, z);
    };
    drum(-1.65, -0.5, 0.78, 4, "#ffffff");
    drum(0.05, -0.75, 0.6, 3, "#ff5a36");
    drum(1.65, -0.6, 0.68, 4, "#0a3fc4");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
      const cell = data.put(kit.box(0.52, 0.16, 0.36, r === 0 ? "#06213d" : "#fff6dc", 0.04), -1.5 + c * 0.6, 0.08, 0.72 + r * 0.45);
      if (r) spin.push({ o: cell, f: (o, t) => (o.position.y = 0.38 + Math.max(0, Math.sin(t * 1.6 - c * 0.7)) ** 6 * 0.3) });
    }

    // Pipeline: containers and a crane that puts them down.
    const ship = floor("#36a888");
    const boxes = ["#ff5a36", "#0a3fc4", "#ffc928", "#ffffff"];
    for (let i = 0; i < 7; i++) {
      const y = i < 4 ? 0 : i < 6 ? 1 : 2;
      const x = i < 4 ? i : i < 6 ? i - 3.5 : 1.5;
      const m = ship.put(kit.box(1.02, 0.56, 0.72, boxes[(i * 3) % 4], 0.04), -2.0 + x * 1.08, 0.29 + y * 0.57, -0.75);
      for (let j = 0; j < 5; j++) {
        const rib = kit.box(0.05, 0.44, 0.03, boxes[(i * 3) % 4], 0.01);
        rib.position.set(-0.36 + j * 0.18, 0, 0.37);
        m.add(rib);
      }
    }
    ship.put(kit.box(0.2, 1.75, 0.2, "#06213d", 0.03), 2.2, 0.87, 0.6);
    ship.put(kit.box(2.9, 0.17, 0.17, "#06213d", 0.03), 0.95, 1.7, 0.6);
    const rope = ship.put(kit.box(0.04, 0.5, 0.04, "#06213d", 0.01), 0, 1.4, 0.6);
    const load = ship.put(kit.box(0.8, 0.44, 0.55, "#ffc928", 0.04), 0, 0.95, 0.6);
    spin.push({ o: rope, f: (o, t) => (o.position.x = 0.7 + Math.sin(t * 0.8) * 0.95) }, { o: load, f: (o, t) => (o.position.x = 0.7 + Math.sin(t * 0.8) * 0.95) });

    const floors = [ui, server, data, ship];
    const out = [0, 0, 0, 0];
    let reading = -1;
    return (f) => {
      const open = f.reduced ? 1 : f.tall ? smooth(seg(f.p, 0.2, 0.5)) : smooth(seg(f.p, 0, 0.12));
      // Which floor is being read: the copy has an opening panel and one per floor.
      const at = f.tall ? -1 : Math.round(f.p * 4) - 1;
      if (at !== reading) {
        reading = at;
        play("whoosh", 1 - at / 4);
      }
      const gap = mix(2.12, 2.62, open);
      let look = 1.5 * gap;
      floors.forEach((l, i) => {
        const on = i === at ? 1 : 0;
        out[i] += (on - out[i]) * (f.reduced ? 1 : 1 - Math.exp(-f.delta * 5));
        const land = f.reduced ? 1 : outBack(seg(f.enter, 0.2 + (3 - i) * 0.13, 0.55 + (3 - i) * 0.13));
        l.g.position.set(out[i] * -0.7, (3 - i) * gap + (1 - land) * 8 + (f.reduced ? 0 : Math.sin(f.time * 0.9 + i) * 0.04), out[i] * 1.9);
        l.g.visible = land > 0.01;
        look += out[i] * ((3 - i) * gap - 1.5 * gap) * 0.3;
      });
      for (const s of spin) s.f(s.o, f.reduced ? 0.8 : f.time);
      const a = -0.52 + f.p * 0.2 + f.px * 0.14;
      const near = f.tall ? 39 : 38;
      kit.aim([Math.sin(a) * near, look + 13 + f.py * 1.5, Math.cos(a) * near], [0, look + 0.7, 0], f.tall ? [0, 0] : [0.21, -0.03]);
    };
  },
);

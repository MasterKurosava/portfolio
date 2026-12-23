// set-market: Teknolab. Two stalls side by side with the same goods. The competitor changes the
// price on the board, the seller's board answers a moment later a little lower, and the buyers walk
// over. The prices are the made-up ones of the table in the page.
import { CapsuleGeometry, CylinderGeometry, Mesh, MeshStandardNodeMaterial, PlaneGeometry, SphereGeometry, type Group } from "three/webgpu";
import { play } from "@/lib/sound";
import { makeSet, mix, outBack, seeded, seg, smooth } from "@/sets/engine";

const ROUND = 4.4;

export default makeSet(
  { shadow: "#6b3a00", shadowOpacity: 0.5, fov: 22, reach: 9.5, sun: [-7, 13, 9], sky: "#fffaf0", ground: "#ffb300", fill: 1.9 },
  (kit) => {
    const { scene, element } = kit;
    const rows = JSON.parse(element.dataset.rows ?? "[]") as [string, number, number][];
    const text = getComputedStyle(document.body).fontFamily;
    const words = [element.dataset.competitor ?? "", element.dataset.seller ?? ""];
    const price = (n: number) => `${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1 ")}`;

    const stall = (side: 0 | 1) => {
      const main = side ? "#e5230f" : "#2a5bd7";
      const g = kit.group();
      const put = (m: Mesh, x: number, y: number, z: number, rx = 0) => {
        m.position.set(x, y, z);
        m.rotation.x = rx;
        g.add(m);
        return m;
      };
      put(kit.box(3.3, 0.95, 1.3, "#fff6dc", 0.06), 0, 0.475, 0);
      put(kit.box(3.5, 0.14, 1.5, main, 0.05), 0, 1.02, 0);
      for (const x of [-1.62, 1.62]) for (const z of [-0.62, 0.62]) put(kit.box(0.1, z < 0 ? 3.05 : 2.7, 0.1, "#fff6dc", 0.03), x, z < 0 ? 1.52 : 1.35, z);
      // The awning: sloping stripes with a scalloped edge.
      for (let i = 0; i < 7; i++) {
        const c = i % 2 ? "#fff6dc" : main;
        const x = (i - 3) * 0.54;
        put(kit.box(0.54, 0.09, 2.0, c, 0.02), x, 2.98, 0.14, 0.34);
        const lip = put(kit.mesh(new CylinderGeometry(0.27, 0.27, 0.08, 24, 1, false, Math.PI / 2, Math.PI), c), x, 2.64, 1.1);
        lip.rotation.set(-Math.PI / 2, 0, 0);
      }
      // Goods: the same on both.
      const random = seeded(5);
      for (let c = 0; c < 3; c++) {
        put(kit.box(0.92, 0.26, 0.9, "#c98a3a", 0.04), (c - 1) * 1.06, 1.2, 0.12, 0.12);
        const color = ["#ff7a1a", "#3aa655", "#d9263f"][c];
        for (let i = 0; i < 9; i++)
          put(kit.mesh(new SphereGeometry(0.15, 20, 14), kit.mat(color, { rough: 0.4 })), (c - 1) * 1.06 + ((i % 3) - 1) * 0.27 + (random() - 0.5) * 0.03, 1.4 + (i % 2) * 0.02, 0.12 + (Math.floor(i / 3) - 1) * 0.25);
      }
      // The price board on the roof.
      let value = Number(rows[0]?.[side + 1] ?? 0);
      const art = kit.canvas(1024, 448, (c) => {
        c.fillStyle = side ? "#e5230f" : "#fffaf0";
        c.beginPath();
        c.roundRect(0, 0, 1024, 448, 56);
        c.fill();
        c.textAlign = "center";
        c.textBaseline = "alphabetic";
        c.fillStyle = side ? "#fff6dc" : "#2a1700";
        c.font = `400 78px ${kit.face}`;
        c.fillText(words[side], 512, 132);
        c.font = `400 168px ${kit.face}`;
        const digits = price(value);
        const wide = c.measureText(digits).width;
        c.fillText(digits, 462, 340);
        // The display face has no tenge sign in its web subset.
        c.font = `800 150px ${text}`;
        c.fillText("₸", 462 + wide / 2 + 74, 338);
      });
      const board = kit.group();
      for (const back of [0, 1]) {
        const face = new Mesh(kit.own(new PlaneGeometry(3.1, 1.356)), kit.own(new MeshStandardNodeMaterial({ map: art.map, alphaTest: 0.5, roughness: 0.75 })));
        face.position.z = back ? -0.07 : 0.07;
        if (back) face.rotation.x = Math.PI;
        board.add(face);
      }
      board.add(kit.box(3.04, 1.3, 0.12, side ? "#b3170a" : "#e8dcc0", 0.05));
      board.position.set(0, 4.2, -0.1);
      for (const x of [-0.9, 0.9]) put(kit.box(0.1, 0.9, 0.1, "#2a1700", 0.03), x, 3.45, -0.1);
      g.add(board);
      scene.add(g);
      return {
        g,
        board,
        show(next: number) {
          if (next === value) return;
          value = next;
          play("clack", side);
          art.redraw();
        },
      };
    };
    const stalls = [stall(0), stall(1)];

    // Buyers: wooden pegs.
    const COLORS = ["#2a1700", "#1f6bff", "#ff7a1a", "#0c6a55", "#7d5cff", "#e5230f", "#fff6dc"];
    const people = COLORS.map((c, i) => {
      const body = kit.mesh(new CapsuleGeometry(0.21, 0.42, 6, 20), c);
      body.position.y = 0.42;
      const head = kit.mesh(new SphereGeometry(0.2, 24, 18), "#ffd9b0");
      head.position.y = 1.02;
      const g: Group = kit.group(body, head);
      scene.add(g);
      return { g, i, side: 0, move: 1, from: [0, 0] as [number, number] };
    });
    const X = 2.15;
    /** Where buyer `i` stands at a stall: a loose half ring in front of the counter. */
    const spot = (i: number, side: number): [number, number] => {
      const a = ((i - 3) / 3) * 0.95;
      return [(side ? X : -X) + Math.sin(a) * 1.45, 1.55 + Math.cos(a) * 0.75 + (i % 2) * 0.42];
    };
    for (const p of people) p.from = spot(p.i, 0);

    return (f) => {
      const t = f.reduced ? 3.4 : f.time;
      const turn = Math.floor(t / ROUND);
      const now = t - turn * ROUND;
      const count = Math.max(1, rows.length);
      const row = rows[turn % count];
      const last = turn ? rows[(turn - 1) % count] : row;
      stalls.forEach((s, side) => {
        // Each board flips once a round; the seller's answers the competitor's.
        const k = turn === 0 && !side ? 1 : seg(now, side ? 1.5 : 0.1, side ? 2.15 : 0.75);
        s.show(Number((k > 0.5 ? row : last)?.[side + 1] ?? 0));
        s.board.rotation.x = f.reduced ? 0 : outBack(k) * Math.PI * 2;
        const rise = f.reduced ? 1 : outBack(seg(f.enter, 0.3 + side * 0.15, 0.75 + side * 0.15));
        s.g.position.set(side ? X : -X, 0, 0);
        s.g.scale.set(1, Math.max(0.001, rise), 1);
      });
      for (const p of people) {
        const goal = f.reduced || now > 2.1 + p.i * 0.09 ? 1 : now > 0.7 + p.i * 0.07 && p.i % 7 !== 6 ? 0 : p.side;
        if (goal !== p.side) {
          p.from = [p.g.position.x, p.g.position.z];
          p.side = goal;
          p.move = 0;
        }
        p.move = Math.min(1, p.move + f.delta / 0.85);
        const to = spot(p.i, p.side);
        const k = f.reduced ? 1 : smooth(p.move);
        p.g.position.set(mix(p.from[0], to[0], k), p.move < 1 && !f.reduced ? Math.abs(Math.sin(p.move * Math.PI * 4)) * 0.22 : 0, mix(p.from[1], to[1], k) + Math.sin(k * Math.PI) * 0.5);
        p.g.rotation.z = p.move < 1 ? Math.sin(p.move * Math.PI * 8) * 0.12 : 0;
        p.g.scale.setScalar(Math.max(0.001, f.reduced ? 1 : outBack(seg(f.enter, 0.6 + p.i * 0.03, 0.85 + p.i * 0.02))));
      }
      const a = -0.3 + f.p * 0.42 + f.px * 0.12;
      const near = f.tall ? 40 : 26;
      kit.aim([Math.sin(a) * near, 7.4 + f.py, Math.cos(a) * near], [0, 2.1, 0.3], f.tall ? [0, 0] : [0.2, 0]);
    };
  },
);

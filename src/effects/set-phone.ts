// set-phone: the last screen. A call is the easiest way to reach Mikhail, so a desk phone stands
// there and rings now and then, and at once under the pointer. A paper plane circles it: Telegram.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, MeshStandardNodeMaterial, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three/webgpu";
import { play } from "@/lib/sound";
import { makeSet, outBack, seg } from "@/sets/engine";

export default makeSet(
  { shadow: "#7a1200", shadowOpacity: 0.5, fov: 21, reach: 8, sun: [-7, 12, 8], sky: "#fff3ea", ground: "#ff7a55", fill: 2 },
  (kit) => {
    const { scene } = kit;
    const cream = kit.mat("#fff1e6", { rough: 0.32 });
    const dark = kit.mat("#260800", { rough: 0.45 });
    // The body: a wedge with a sloping face, extruded across.
    const s = new Shape();
    s.moveTo(-1.5, 0);
    s.lineTo(1.5, 0);
    s.quadraticCurveTo(1.72, 0.05, 1.62, 0.34);
    s.lineTo(0.05, 1.72);
    s.quadraticCurveTo(-0.1, 1.86, -0.4, 1.86);
    s.lineTo(-1.05, 1.86);
    s.quadraticCurveTo(-1.3, 1.84, -1.36, 1.5);
    s.closePath();
    const wedge = new ExtrudeGeometry(s, { depth: 3.1, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 12 });
    wedge.translate(0, 0.1, -1.55);
    wedge.rotateY(-Math.PI / 2);
    const body = kit.mesh(wedge, cream);
    const phone = kit.group(body);

    // The dial lies on the sloping face.
    const dial = kit.group();
    const ring = kit.mesh(new CylinderGeometry(0.98, 1.02, 0.12, 56), dark);
    const wheel = kit.group();
    const disc = kit.mesh(new CylinderGeometry(0.9, 0.9, 0.1, 56), kit.mat("#ff5a36", { rough: 0.35 }));
    disc.position.y = 0.1;
    wheel.add(disc);
    for (let i = 0; i < 10; i++) {
      const a = 0.75 + (i / 12) * Math.PI * 2;
      const hole = kit.mesh(new CylinderGeometry(0.135, 0.135, 0.05, 24), kit.mat("#fff1e6"));
      hole.position.set(Math.cos(a) * 0.65, 0.14, Math.sin(a) * 0.65);
      wheel.add(hole);
    }
    const hub = kit.mesh(new CylinderGeometry(0.34, 0.36, 0.1, 40), kit.mat("#ffc928", { rough: 0.4 }));
    hub.position.y = 0.18;
    wheel.add(hub);
    dial.add(ring, wheel);
    dial.position.set(0, 1.12, 0.93);
    dial.rotation.x = Math.atan2(1.38, 1.57);
    phone.add(dial);
    // The cradle and the handset.
    for (const x of [-0.82, 0.82]) {
      const fork = kit.box(0.32, 0.42, 0.75, cream, 0.12);
      fork.position.set(x, 2.08, -0.72);
      phone.add(fork);
    }
    const handset = kit.group();
    const grip = kit.mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(-1.62, 0, 0), new Vector3(-1.05, 0.33, 0), new Vector3(0, 0.44, 0), new Vector3(1.05, 0.33, 0), new Vector3(1.62, 0, 0)]), 40, 0.24, 20), dark);
    handset.add(grip);
    for (const x of [-1.62, 1.62]) {
      const cup = kit.mesh(new CylinderGeometry(0.4, 0.5, 0.42, 36), dark);
      cup.position.set(x, -0.1, 0);
      const cap = kit.mesh(new SphereGeometry(0.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), dark);
      cap.position.set(x, 0.1, 0);
      cap.scale.y = 0.55;
      handset.add(cup, cap);
    }
    phone.add(handset);
    // The coiled cord.
    const turns: Vector3[] = [];
    for (let i = 0; i <= 260; i++) {
      const k = i / 260;
      const a = k * Math.PI * 2 * 17;
      turns.push(new Vector3(-1.75 - Math.sin(k * Math.PI) * 1.05 + Math.cos(a) * 0.13, 0.17 + Math.sin(a) * 0.13 + (1 - Math.min(1, k * 7)) * 0.4, -0.9 + k * 2.1 - Math.sin(k * Math.PI) * 0.2));
    }
    phone.add(kit.mesh(new TubeGeometry(new CatmullRomCurve3(turns), 700, 0.045, 7), dark));
    scene.add(phone);
    kit.hot(body, grip, ring, disc);

    // The paper plane.
    const fold = new BufferGeometry();
    const P = [0, 0, 1.1, -0.72, 0.12, -0.75, -0.09, 0.06, -0.62, 0, 0, 1.1, -0.09, 0.06, -0.62, 0, -0.32, -0.62, 0, 0, 1.1, 0, -0.32, -0.62, 0.09, 0.06, -0.62, 0, 0, 1.1, 0.09, 0.06, -0.62, 0.72, 0.12, -0.75];
    fold.setAttribute("position", new BufferAttribute(new Float32Array(P), 3));
    fold.computeVertexNormals();
    const plane = kit.mesh(fold, kit.own(new MeshStandardNodeMaterial({ color: "#ffffff", side: DoubleSide, roughness: 0.8, flatShading: true })));
    scene.add(plane);
    const ahead = new Vector3();
    const path = (t: number, v: Vector3) => v.set(Math.cos(t) * 3.7, 3.35 + Math.sin(t * 2) * 0.5, Math.sin(t) * 2.5);

    let ringing = 0;
    return (f) => {
      const cycle = f.time % 5;
      const want = f.reduced ? 0 : f.hit ? 1 : cycle > 1 && cycle < 2.4 ? 1 : 0;
      ringing += (want - ringing) * (1 - Math.exp(-f.delta * 14));
      if (want && ringing > 0.5) play("ring");
      const shake = Math.sin(f.time * 62) * ringing;
      handset.position.set(0, 2.36 + ringing * 0.12 + Math.abs(shake) * 0.06, -0.72);
      handset.rotation.z = shake * 0.055;
      const drop = f.reduced ? 1 : outBack(seg(f.enter, 0.35, 0.8));
      phone.position.y = (1 - drop) * 6;
      phone.rotation.set(0, -0.42 + f.px * 0.25, shake * 0.008);
      wheel.rotation.y = f.reduced ? 0 : Math.max(0, Math.sin(f.time * 0.9)) ** 2 * -1.6;
      const t = f.reduced ? 5.4 : f.time * 0.75;
      path(t, plane.position);
      path(t + 0.06, ahead);
      plane.lookAt(ahead);
      plane.rotateZ(-0.45);
      kit.aim([f.px * 1.2, 7.6 + f.py, f.tall ? 25 : 23], [0, 1.75, 0], f.tall ? [0, 0] : [0.24, 0.01]);
    };
  },
);

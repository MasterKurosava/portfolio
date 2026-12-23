// The sets of the page: each chapter is a small built world with its own camera, sun and shadows.
//
// Diorama draws every element of a page in one scene with one camera, which is right for copies of
// photos and type. A set needs a lens of its own and real shadows, so it is rendered into a texture
// here and the element's copy shows that texture. It stays a Diorama effect in every other way: it
// follows its element, sleeps off screen, and leaves the page as plain HTML without a GPU.
//
// The sky and the floor are transparent: only the shadows are drawn on the floor, so the colour of
// the chapter is plain CSS and is there before, and without, the 3D.
import { effect } from "@dioramajs/diorama";
import { texture, uv, vec4 } from "three/tsl";
import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HalfFloatType,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RenderTarget,
  Scene,
  ShadowNodeMaterial,
  SRGBColorSpace,
  type Texture,
  Vector2,
} from "three/webgpu";
import type { BufferGeometry } from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** Where `p` is between `a` and `b`, 0..1. */
export const seg = (p: number, a: number, b: number): number => clamp01((p - a) / (b - a));
export const smooth = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const outCubic = (t: number): number => 1 - (1 - clamp01(t)) ** 3;
/** Lands with a small overshoot, like a toy put down. */
export const outBack = (t: number): number => {
  const x = clamp01(t) - 1;
  return 1 + 2.4 * x * x * x + 1.4 * x * x;
};
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export interface SetFrame {
  /** Scroll through the chapter: 0 as its stage takes the screen, 1 as it lets go. */
  p: number;
  /** 0 as the stage peeks in from below, 1 once it fills the screen. */
  enter: number;
  /** Seconds on screen. Frozen under reduced motion. */
  time: number;
  delta: number;
  /** Damped pointer, -1..1 on both axes, y up; 0,0 when there is none. */
  px: number;
  py: number;
  /** Width over height of the stage. */
  aspect: number;
  /** The stage is taller than wide. */
  tall: boolean;
  reduced: boolean;
  /** Meshes registered with `kit.hot` under the pointer, nearest first. */
  hit: Object3D | null;
}

export interface Kit {
  scene: Scene;
  camera: PerspectiveCamera;
  sun: DirectionalLight;
  /** The light of the sky, which fills the shadows. */
  sky: HemisphereLight;
  /** The chapter: the element that carries the colour of the ground. */
  chapter: HTMLElement;
  element: HTMLElement;
  low: boolean;
  mat(color: string, options?: { rough?: number; metal?: number; glow?: string }): MeshStandardNodeMaterial;
  box(w: number, h: number, d: number, color: string | Material, r?: number): Mesh;
  mesh(geometry: BufferGeometry, color: string | Material): Mesh;
  group(...children: Object3D[]): Group;
  /** A picture drawn with canvas 2D; call `draw` again to redraw it. */
  canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): { map: CanvasTexture; redraw(): void };
  /** The face of the page's display type, for canvas 2D. */
  face: string;
  texture(url: string): Promise<Texture>;
  /** Takes the pointer: `frame.hit` reports these. */
  hot(...objects: Object3D[]): void;
  /** Aims the camera; `shift` moves the picture by shares of the stage (x right, y up). */
  aim(from: [number, number, number], at: [number, number, number], shift?: [number, number]): void;
  /** Keeps something alive: disposed with the set. */
  own<T extends { dispose(): void }>(thing: T): T;
}

export interface SetOptions {
  /** Colour of the shadows on the floor: the chapter's own hue, much darker. */
  shadow: string;
  shadowOpacity?: number;
  /** false: nothing stands on the ground, so no shadows are drawn on it. */
  floor?: boolean;
  fov?: number;
  /** Half the side of the square of floor the sun casts shadows on. */
  reach?: number;
  sun?: [number, number, number];
  sunPower?: number;
  sky?: string;
  ground?: string;
  fill?: number;
}

type Update = (frame: SetFrame) => void;

export function makeSet(options: SetOptions, build: (kit: Kit) => Update | Promise<Update>) {
  return effect({}, async (ctx) => {
    const { app, place, render, onDispose, invalidate, signal } = ctx;
    const element = ctx.element as HTMLElement;
    const renderer = render.renderer;
    const low = ctx.quality === "low";
    const narrow = window.matchMedia("(max-width: 767px)");
    const phone = narrow.matches;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;

    const scene = new Scene();
    const camera = new PerspectiveCamera(options.fov ?? 24, 1, 1, 200);
    const reach = options.reach ?? 12;
    const sun = new DirectionalLight("#fff4e2", options.sunPower ?? 3.1);
    sun.position.set(...(options.sun ?? [-9, 16, 10]));
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(low || phone ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 60 });
    sun.shadow.radius = 2.2;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.035;
    const sky = new HemisphereLight(options.sky ?? "#ffffff", options.ground ?? "#c9a99a", options.fill ?? 1.7);
    scene.add(sun, sun.target, sky);

    const floorMaterial = new ShadowNodeMaterial({ color: new Color(options.shadow), transparent: true });
    floorMaterial.opacity = options.shadowOpacity ?? 0.42;
    const floor = new Mesh(new PlaneGeometry(120, 120), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    if (options.floor !== false) scene.add(floor);

    const chapter = (element.closest("[data-chapter]") ?? element) as HTMLElement;

    // ── The kit ──
    const owned: { dispose(): void }[] = [];
    const own = <T extends { dispose(): void }>(thing: T): T => {
      owned.push(thing);
      return thing;
    };
    const materials = new Map<string, MeshStandardNodeMaterial>();
    const boxes = new Map<string, BufferGeometry>();
    const hot: Object3D[] = [];
    const face = getComputedStyle(document.documentElement).getPropertyValue("--font-dela").trim() || "sans-serif";
    let shift: [number, number] = [0, 0];

    const kit: Kit = {
      scene,
      camera,
      sun,
      sky,
      chapter,
      element,
      low,
      face,
      own,
      mat(color, { rough = 0.72, metal = 0, glow } = {}) {
        const key = `${color}|${rough}|${metal}|${glow}`;
        let m = materials.get(key);
        if (!m) {
          m = own(new MeshStandardNodeMaterial({ color: new Color(color), roughness: rough, metalness: metal }));
          if (glow) m.emissive = new Color(glow);
          materials.set(key, m);
        }
        return m;
      },
      box(w, h, d, color, r = 0.06) {
        const key = [w, h, d, r].map((n) => n.toFixed(3)).join();
        let g = boxes.get(key);
        if (!g) {
          g = own(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) as unknown as BufferGeometry);
          boxes.set(key, g);
        }
        return kit.mesh(g, color);
      },
      mesh(geometry, color) {
        own(geometry);
        const m = new Mesh(geometry, typeof color === "string" ? kit.mat(color) : color);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      },
      group(...children) {
        const g = new Group();
        if (children.length) g.add(...children);
        return g;
      },
      canvas(w, h, draw) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d") as CanvasRenderingContext2D;
        const map = own(new CanvasTexture(c));
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = 8;
        const redraw = () => {
          g.clearRect(0, 0, w, h);
          draw(g);
          map.needsUpdate = true;
        };
        redraw();
        return { map, redraw };
      },
      texture: (url) => ctx.texture(url, { priority: "high" }),
      hot: (...objects) => void hot.push(...objects),
      aim(from, at, by = [0, 0]) {
        camera.position.set(...from);
        camera.lookAt(...at);
        shift = by;
      },
    };

    await document.fonts?.ready;
    const update = await build(kit);
    if (signal.aborted) return;

    // ── The picture ──
    const target = new RenderTarget(4, 4, { samples: 4, type: HalfFloatType });
    const picture = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false });
    // The target holds premultiplied colour (it is cleared to nothing and blended over).
    const shot = texture(target.texture, uv().flipY());
    picture.colorNode = vec4(shot.rgb.div(shot.a.max(0.0001)), shot.a);
    place(new Mesh(new PlaneGeometry(1, 1), picture), { fit: "box", replace: true });

    onDispose(() => {
      target.dispose();
      sun.shadow.map?.dispose();
      floor.geometry.dispose();
      floorMaterial.dispose();
      for (const thing of owned) thing.dispose();
    });

    const clear = new Color();
    const ray = new Raycaster();
    const at = new Vector2();
    const frame: SetFrame = { p: 0, enter: 0, time: 0, delta: 0, px: 0, py: 0, aspect: 1, tall: false, reduced: false, hit: null };
    window.addEventListener("portfolio:ready", () => invalidate(), { signal });

    return (input) => {
      const w = Math.round(input.width);
      const h = Math.round(input.height);
      if (w < 2 || h < 2) return false;
      const vh = app.stage.height.peek();
      const ratio = Math.min(app.stage.pixelRatio.peek() || 1, low ? 1 : 2, Math.sqrt(4_200_000 / (w * h)));
      const tw = Math.round(w * ratio);
      const th = Math.round(h * ratio);
      if (target.width !== tw || target.height !== th) target.setSize(tw, th);

      // A pinned stage plays over its chapter's travel; one that scrolls by plays as it passes.
      const box = chapter.getBoundingClientRect();
      const travel = box.height - h;
      frame.p = !narrow.matches && travel > vh * 0.25 ? clamp01((input.y - box.top) / travel) : clamp01((vh - input.y - h * 0.5) / vh);
      frame.enter = clamp01((vh - input.y) / Math.min(vh, h));
      frame.reduced = input.reducedMotion;
      frame.delta = Math.min(0.05, input.delta || 0.016);
      frame.time = input.time;
      frame.aspect = w / h;
      frame.tall = w < h;
      const over = Number.isFinite(input.pointer.x) && !frame.reduced && !phone;
      const tx = over ? Math.max(-1, Math.min(1, input.pointer.x * 2 - 1)) : 0;
      const ty = over ? Math.max(-1, Math.min(1, input.pointer.y * 2 - 1)) : 0;
      const k = 1 - Math.exp(-frame.delta * 4);
      frame.px += (tx - frame.px) * k;
      frame.py += (ty - frame.py) * k;

      frame.hit = null;
      if (hot.length && over && input.over) {
        ray.setFromCamera(at.set(tx, ty), camera);
        frame.hit = ray.intersectObjects(hot, false)[0]?.object ?? null;
      }

      update(frame);

      camera.aspect = frame.aspect;
      if (shift[0] || shift[1]) camera.setViewOffset(w, h, -shift[0] * w, shift[1] * h, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();

      const before = renderer.getRenderTarget();
      const alpha = renderer.getClearAlpha();
      renderer.getClearColor(clear as never);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(before);
      renderer.setClearColor(clear, alpha);
      return !frame.reduced;
    };
  });
}

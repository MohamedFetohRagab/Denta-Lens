import { BufferGeometry, Color, Float32BufferAttribute } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ArchType, DistalSign, ToothMorphology, ToothType } from "../dental-types";

/**
 * Procedural tooth modelling toolkit.
 *
 * Local tooth frame (before the scene rotates/flips the tooth into the arch):
 *   +Y  = towards the crown (occlusal/incisal), the cemento-enamel junction (CEJ) is at y = 0
 *   -Y  = towards the root apex
 *   +Z  = facial (labial / buccal)
 *   +X  = a mesiodistal direction; `distalSign` tells which sign is DISTAL for this tooth.
 * Feature coordinates in this folder are written "distal-positive" and multiplied by distalSign.
 *
 * A tooth is a stack of superelliptical cross-sections ("loft") whose width, depth, offset and
 * squareness change with height, closed on top by a height-field (cusps, ridges, fossae).
 */

const TAU = Math.PI * 2;

export interface ToothGeometryParams {
  toothType: ToothType;
  arch: ArchType;
  morphology: ToothMorphology;
  distalSign: DistalSign;
}

export interface LoftSection {
  y: number;
  /** Full mesiodistal width at this height. */
  w: number;
  /** Full facio-lingual depth at this height. */
  d: number;
  ox?: number;
  oz?: number;
  /** Superellipse exponent: 2 = ellipse, higher = squarer. */
  n?: number;
}

export interface LoftCap {
  /** Concentric ring factors from rim (1) to the centre; the centre itself is a pole vertex. */
  factors: readonly number[];
  /** Height added to the last section for local coords (x, z) at ring factor f. */
  height: (x: number, z: number, f: number) => number;
  /** Where the apex/centre of the cap sits relative to the last section centre. */
  tip?: { x: number; z: number };
}

export interface LoftOptions {
  radialSegments?: number;
  subdivide?: number;
  cap?: LoftCap;
}

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function catmull(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function densify(sections: LoftSection[], sub: number): LoftSection[] {
  if (sub <= 1 || sections.length < 3) return sections;
  const at = (i: number): LoftSection => sections[Math.min(Math.max(i, 0), sections.length - 1)] as LoftSection;
  const out: LoftSection[] = [];
  for (let i = 0; i < sections.length - 1; i++) {
    const a = at(i - 1);
    const b = at(i);
    const c = at(i + 1);
    const d = at(i + 2);
    for (let k = 0; k < sub; k++) {
      const t = k / sub;
      out.push({
        y: b.y + (c.y - b.y) * t,
        w: Math.max(0.05, catmull(a.w, b.w, c.w, d.w, t)),
        d: Math.max(0.05, catmull(a.d, b.d, c.d, d.d, t)),
        ox: catmull(a.ox ?? 0, b.ox ?? 0, c.ox ?? 0, d.ox ?? 0, t),
        oz: catmull(a.oz ?? 0, b.oz ?? 0, c.oz ?? 0, d.oz ?? 0, t),
        n: (b.n ?? 2.4) + ((c.n ?? 2.4) - (b.n ?? 2.4)) * t,
      });
    }
  }
  out.push(at(sections.length - 1));
  return out;
}

function unitRing(n: number, seg: number): Float32Array {
  const e = 2 / n;
  const ring = new Float32Array(seg * 2);
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    ring[i * 2] = Math.sign(c) * Math.pow(Math.abs(c), e);
    ring[i * 2 + 1] = Math.sign(s) * Math.pow(Math.abs(s), e);
  }
  return ring;
}

/** Builds a closed, indexed, smooth-shaded lofted surface. Sections go from bottom to top. */
export function loft(input: LoftSection[], opts: LoftOptions = {}): BufferGeometry {
  const seg = opts.radialSegments ?? 32;
  const sections = densify(input, opts.subdivide ?? 1);
  const ringCache = new Map<number, Float32Array>();
  const ringFor = (n: number): Float32Array => {
    const key = Math.round(n * 100);
    let r = ringCache.get(key);
    if (!r) {
      r = unitRing(n, seg);
      ringCache.set(key, r);
    }
    return r;
  };

  const pos: number[] = [];
  let ringCount = 0;

  for (const s of sections) {
    const ring = ringFor(s.n ?? 2.4);
    const ox = s.ox ?? 0;
    const oz = s.oz ?? 0;
    for (let i = 0; i < seg; i++) {
      pos.push(ox + (ring[i * 2] as number) * (s.w / 2), s.y, oz + (ring[i * 2 + 1] as number) * (s.d / 2));
    }
    ringCount++;
  }

  const last = sections[sections.length - 1] as LoftSection;
  const first = sections[0] as LoftSection;
  const cap = opts.cap;
  let topPole: [number, number, number] | null = null;

  if (cap) {
    const ring = ringFor(last.n ?? 2.4);
    const tip = cap.tip ?? { x: 0, z: 0 };
    const lox = last.ox ?? 0;
    const loz = last.oz ?? 0;
    for (const f of cap.factors) {
      const cx = lox + (1 - f) * tip.x;
      const cz = loz + (1 - f) * tip.z;
      for (let i = 0; i < seg; i++) {
        const x = cx + f * (ring[i * 2] as number) * (last.w / 2);
        const z = cz + f * (ring[i * 2 + 1] as number) * (last.d / 2);
        pos.push(x, last.y + cap.height(x, z, f), z);
      }
      ringCount++;
    }
    const px = lox + tip.x;
    const pz = loz + tip.z;
    topPole = [px, last.y + cap.height(px, pz, 0), pz];
  }

  const bottomIndex = ringCount * seg;
  pos.push(first.ox ?? 0, first.y, first.oz ?? 0);
  let topIndex = -1;
  if (topPole) {
    topIndex = bottomIndex + 1;
    pos.push(topPole[0], topPole[1], topPole[2]);
  }

  const idx: number[] = [];
  for (let r = 0; r < ringCount - 1; r++) {
    for (let i = 0; i < seg; i++) {
      const i2 = (i + 1) % seg;
      const a = r * seg + i;
      const b = r * seg + i2;
      const c = (r + 1) * seg + i;
      const d = (r + 1) * seg + i2;
      idx.push(a, c, b, b, c, d);
    }
  }
  for (let i = 0; i < seg; i++) {
    const i2 = (i + 1) % seg;
    idx.push(i, i2, bottomIndex);
    if (topIndex >= 0) {
      const base = (ringCount - 1) * seg;
      idx.push(base + i2, base + i, topIndex);
    }
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ crown profiles */

export interface CrownProfilePoint {
  /** Height as a fraction of crown height (may be negative for a root trunk below the CEJ). */
  t: number;
  /** Width / depth as fractions of the maximum crown width / depth. */
  w: number;
  d: number;
  /** Offsets (fractions of W / D). ox is distal-positive. */
  ox?: number;
  oz?: number;
  n?: number;
}

export function profileToSections(
  profile: readonly CrownProfilePoint[],
  m: ToothMorphology,
  distalSign: DistalSign,
): LoftSection[] {
  return profile.map((p) => ({
    y: p.t * m.crownHeight,
    w: p.w * m.crownWidth,
    d: p.d * m.crownDepth,
    ox: (p.ox ?? 0) * m.crownWidth * distalSign,
    oz: (p.oz ?? 0) * m.crownDepth,
    n: p.n ?? 2.5,
  }));
}

/* ------------------------------------------------------------------ cusps */

export interface Cusp {
  /** Distal-positive fraction of crown width. */
  x: number;
  /** Facial-positive fraction of crown depth. */
  z: number;
  /** Height as a fraction of crown height. */
  h: number;
  /** Gaussian spreads as fractions of width / depth. */
  sx: number;
  sz: number;
}

/** Occlusal surface height field: raised marginal rim + gaussian cusps/ridges, lower central fossa. */
export function makeOcclusalField(
  cusps: readonly Cusp[],
  m: ToothMorphology,
  distalSign: DistalSign,
  rimRise: number,
): (x: number, z: number, f: number) => number {
  const W = m.crownWidth;
  const D = m.crownDepth;
  const H = m.crownHeight;
  const list = cusps.map((c) => ({
    cx: c.x * W * distalSign,
    cz: c.z * D,
    h: c.h * H,
    ix: 1 / (c.sx * W),
    iz: 1 / (c.sz * D),
  }));
  return (x, z, f) => {
    let y = rimRise * H * Math.pow(f, 2.4);
    for (const c of list) {
      const dx = (x - c.cx) * c.ix;
      const dz = (z - c.cz) * c.iz;
      y += c.h * Math.exp(-0.5 * (dx * dx + dz * dz));
    }
    return y;
  };
}

/** Deterministic pseudo-random in [0,1) for the natural irregularity of third molars. */
export function hash01(k: number): number {
  const v = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/* ------------------------------------------------------------------ roots */

export interface RootSpec {
  /** Distal-positive start offset (mm) and facial-positive start offset (mm). */
  x: number;
  z: number;
  w: number;
  d: number;
  length: number;
  /** Apex displacement (mm); tipDx distal-positive, tipDz facial-positive. */
  tipDx: number;
  tipDz: number;
  yTop?: number;
  taper?: number;
  segments?: number;
}

export function createRootGeometry(r: RootSpec, distalSign: DistalSign): BufferGeometry {
  const steps = 10;
  const yTop = r.yTop ?? -0.5;
  const taper = r.taper ?? 1.35;
  const sections: LoftSection[] = [];
  for (let k = steps; k >= 0; k--) {
    const u = k / steps;
    const s = 1 - 0.94 * Math.pow(u, taper);
    sections.push({
      y: yTop - r.length * u,
      w: r.w * s,
      d: r.d * s,
      ox: (r.x + r.tipDx * u * u) * distalSign,
      oz: r.z + r.tipDz * u * u,
      n: 2.1,
    });
  }
  return loft(sections, { radialSegments: r.segments ?? 20 });
}

export interface SingleRootBuild {
  morphology: ToothMorphology;
  distalSign: DistalSign;
  profile: readonly CrownProfilePoint[];
  /** [u, scale] pairs along the root (u = 0 at CEJ, 1 at apex), ascending in u. */
  taper: ReadonlyArray<readonly [number, number]>;
  tip: { dx: number; dz: number };
  cap: LoftCap;
  segments?: number;
}

/** Crown and one root as a single continuous surface (incisors, canines, single-rooted premolars). */
export function buildSingleRootTooth(b: SingleRootBuild): BufferGeometry {
  const m = b.morphology;
  const crown = profileToSections(b.profile, m, b.distalSign);
  const cerv = crown[0] as LoftSection;
  const root: LoftSection[] = [...b.taper].reverse().map(([u, s]) => ({
    y: -u * m.rootLength,
    w: cerv.w * s,
    d: cerv.d * s,
    ox: (cerv.ox ?? 0) + b.tip.dx * b.distalSign * u * u,
    oz: (cerv.oz ?? 0) + b.tip.dz * u * u,
    n: 2.1,
  }));
  const g = loft([...root, ...crown], { radialSegments: b.segments ?? 48, subdivide: 3, cap: b.cap });
  applyToothColors(g, m.crownHeight);
  return g;
}

/** Crown with a root trunk plus separate roots, merged into one geometry. */
export function buildMultiRootTooth(
  crownSections: LoftSection[],
  cap: LoftCap,
  roots: RootSpec[],
  m: ToothMorphology,
  distalSign: DistalSign,
  segments = 48,
): BufferGeometry {
  const parts: BufferGeometry[] = [loft(crownSections, { radialSegments: segments, subdivide: 3, cap })];
  for (const r of roots) parts.push(createRootGeometry(r, distalSign));
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!merged) throw new Error("Failed to merge tooth geometry");
  applyToothColors(merged, m.crownHeight);
  return merged;
}

/* ------------------------------------------------------------------ colour */

const ENAMEL = new Color("#f5efdf");
const CERVICAL = new Color("#e9dab0");
const ROOT = new Color("#dccb9e");

/** Vertex colours: ivory enamel, a slightly warmer cervical band and cementum-coloured roots. */
export function applyToothColors(g: BufferGeometry, crownHeight: number): void {
  const pos = g.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    c.copy(ROOT).lerp(CERVICAL, smoothstep(-1.6, 0.3, y));
    c.lerp(ENAMEL, smoothstep(0.5, crownHeight * 0.6, y));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

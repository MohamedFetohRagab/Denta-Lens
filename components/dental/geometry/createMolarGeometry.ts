import type { BufferGeometry } from "three";
import {
  buildMultiRootTooth,
  hash01,
  makeOcclusalField,
  profileToSections,
  type CrownProfilePoint,
  type Cusp,
  type RootSpec,
  type ToothGeometryParams,
} from "./shared";

function maxillaryCusps(type: ToothGeometryParams["toothType"]): Cusp[] {
  const dl = type === "first-molar" ? 0.14 : type === "second-molar" ? 0.08 : 0.04;
  return [
    { x: -0.25, z: 0.25, h: 0.22, sx: 0.22, sz: 0.2 }, // mesiobuccal
    { x: 0.25, z: 0.26, h: 0.2, sx: 0.22, sz: 0.2 }, // distobuccal
    { x: -0.25, z: -0.25, h: 0.24, sx: 0.24, sz: 0.22 }, // mesiolingual (largest)
    { x: 0.26, z: -0.2, h: dl, sx: 0.2, sz: 0.18 }, // distolingual (reduced)
    { x: 0, z: -0.02, h: 0.07, sx: 0.3, sz: 0.12 }, // oblique ridge
  ];
}

function mandibularCusps(type: ToothGeometryParams["toothType"]): Cusp[] {
  if (type === "first-molar") {
    return [
      { x: -0.28, z: 0.27, h: 0.2, sx: 0.17, sz: 0.17 }, // mesiobuccal
      { x: 0.0, z: 0.29, h: 0.19, sx: 0.17, sz: 0.17 }, // distobuccal
      { x: 0.3, z: 0.14, h: 0.12, sx: 0.15, sz: 0.15 }, // distal
      { x: -0.26, z: -0.26, h: 0.22, sx: 0.18, sz: 0.18 }, // mesiolingual
      { x: 0.14, z: -0.27, h: 0.2, sx: 0.17, sz: 0.17 }, // distolingual
    ];
  }
  const base: Cusp[] = [
    { x: -0.25, z: 0.26, h: 0.19, sx: 0.2, sz: 0.19 },
    { x: 0.25, z: 0.26, h: 0.18, sx: 0.2, sz: 0.19 },
    { x: -0.25, z: -0.26, h: 0.2, sx: 0.2, sz: 0.19 },
    { x: 0.25, z: -0.26, h: 0.18, sx: 0.2, sz: 0.19 },
  ];
  return type === "third-molar" ? [...base, { x: 0.36, z: 0, h: 0.1, sx: 0.14, sz: 0.16 }] : base;
}

/** Third molars: deterministic natural irregularity of cusp position/height. */
function jitter(cusps: Cusp[], seed: number): Cusp[] {
  return cusps.map((c, i) => ({
    ...c,
    x: c.x + (hash01(seed + i * 3.1) - 0.5) * 0.12,
    z: c.z + (hash01(seed + i * 5.7) - 0.5) * 0.12,
    h: c.h * (0.8 + hash01(seed + i * 7.3) * 0.4),
  }));
}

function rootsFor(p: ToothGeometryParams): RootSpec[] {
  const { toothType, arch, morphology: m } = p;
  const W = m.crownWidth;
  const D = m.crownDepth;
  const len = m.rootLength - 0.5;
  const third = toothType === "third-molar";
  const spread = toothType === "first-molar" ? 1 : 0.6;

  if (third) {
    // Fused, conical, irregular root with a small accessory bud.
    return [
      { x: 0, z: 0, w: 0.62 * W, d: (arch === "maxillary" ? 0.66 : 0.8) * D, length: len, tipDx: 2.0, tipDz: -1.0 },
      { x: -0.18 * W, z: 0.2 * D, w: 0.28 * W, d: 0.26 * D, length: len * 0.6, tipDx: 0.4, tipDz: 0.6 },
    ];
  }
  if (arch === "maxillary") {
    return [
      { x: -0.25 * W * (0.7 + 0.3 * spread), z: 0.27 * D, w: 0.4 * W, d: 0.3 * D, length: len * 0.96, tipDx: 0.3, tipDz: 1.0 * spread },
      { x: 0.24 * W * (0.7 + 0.3 * spread), z: 0.27 * D, w: 0.3 * W, d: 0.26 * D, length: len * 0.88, tipDx: 0.8, tipDz: 0.8 * spread },
      { x: 0, z: -0.28 * D, w: 0.42 * W, d: 0.4 * D, length: len * 1.04, tipDx: 0.2, tipDz: -2.6 * spread },
    ];
  }
  return [
    { x: -0.25 * W * (0.7 + 0.3 * spread), z: 0, w: 0.38 * W, d: 0.8 * D, length: len, tipDx: -0.3, tipDz: 0 },
    { x: 0.25 * W * (0.7 + 0.3 * spread), z: 0, w: 0.34 * W, d: 0.74 * D, length: len * 0.93, tipDx: 1.3, tipDz: 0 },
  ];
}

/**
 * Molars: large, boxy multi-cusped crowns on a root trunk.
 * Maxillary 1st/2nd: four cusps + oblique ridge, three roots (the palatal root diverges most).
 * Mandibular 1st: five cusps; 2nd: four cusps; both with two broad roots.
 * Third molars: smaller, irregular crown with jittered cusps and a fused conical root.
 */
export function createMolarGeometry(p: ToothGeometryParams): BufferGeometry {
  const { toothType, arch, morphology: m, distalSign } = p;
  const third = toothType === "third-molar";
  const upper = arch === "maxillary";

  const profile: CrownProfilePoint[] = [
    { t: -0.5, w: 0.78, d: 0.84, n: 2.4 },
    { t: 0, w: 0.86, d: 0.88, n: 2.6 },
    { t: 0.3, w: 1.0, d: 1.0, n: 2.9 },
    { t: 0.65, w: third ? 0.9 : 0.96, d: 0.94, ox: third ? 0.03 : 0, n: 2.9 },
    { t: 0.78, w: third ? 0.84 : 0.9, d: 0.88, ox: third ? 0.04 : 0, n: 2.8 },
  ];
  const seed = (upper ? 11 : 29) + (p.distalSign === 1 ? 1 : 2);
  let cusps = upper ? maxillaryCusps(toothType) : mandibularCusps(toothType);
  if (third) cusps = jitter(cusps, seed);

  const field = makeOcclusalField(cusps, m, distalSign, 0.05);
  const sections = profileToSections(profile, m, distalSign);
  return buildMultiRootTooth(sections, { factors: [1, 0.82, 0.62, 0.42, 0.22], height: field }, rootsFor(p), m, distalSign);
}

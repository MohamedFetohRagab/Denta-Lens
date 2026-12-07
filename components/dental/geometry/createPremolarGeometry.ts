import type { BufferGeometry } from "three";
import {
  buildMultiRootTooth,
  buildSingleRootTooth,
  makeOcclusalField,
  profileToSections,
  type CrownProfilePoint,
  type Cusp,
  type RootSpec,
  type ToothGeometryParams,
} from "./shared";

function cuspsFor(arch: ToothGeometryParams["arch"], type: ToothGeometryParams["toothType"]): Cusp[] {
  if (arch === "maxillary") {
    return type === "first-premolar"
      ? [
          { x: 0, z: 0.24, h: 0.22, sx: 0.26, sz: 0.2 }, // buccal
          { x: 0, z: -0.24, h: 0.17, sx: 0.26, sz: 0.2 }, // palatal
        ]
      : [
          { x: 0, z: 0.22, h: 0.19, sx: 0.27, sz: 0.2 },
          { x: 0, z: -0.22, h: 0.17, sx: 0.27, sz: 0.2 },
        ];
  }
  return type === "first-premolar"
    ? [
        { x: 0, z: 0.2, h: 0.26, sx: 0.3, sz: 0.22 }, // large buccal cusp
        { x: 0.02, z: -0.28, h: 0.06, sx: 0.16, sz: 0.12 }, // vestigial lingual cusp
        { x: 0, z: -0.02, h: 0.08, sx: 0.12, sz: 0.4 }, // transverse ridge
      ]
    : [
        { x: 0, z: 0.2, h: 0.22, sx: 0.26, sz: 0.2 },
        { x: -0.24, z: -0.24, h: 0.15, sx: 0.2, sz: 0.17 }, // mesiolingual
        { x: 0.26, z: -0.22, h: 0.13, sx: 0.2, sz: 0.17 }, // distolingual
      ];
}

/**
 * Premolars: roughly square-to-oval crown with a buccal cusp and a lingual cusp (maxillary: two
 * near-equal cusps; mandibular first: big buccal + tiny lingual; mandibular second: three-cusp).
 * Maxillary first premolars have two roots (buccal/palatal) off a short trunk; the rest have one.
 */
export function createPremolarGeometry(p: ToothGeometryParams): BufferGeometry {
  const { toothType, arch, morphology: m, distalSign } = p;
  const twoRoots = arch === "maxillary" && toothType === "first-premolar";

  const crownProfile: CrownProfilePoint[] = [
    { t: 0, w: 0.76, d: 0.84, n: 2.3 },
    { t: 0.3, w: 0.98, d: 1.0, n: 2.5 },
    { t: 0.6, w: 1.0, d: 0.96, n: 2.7 },
    { t: 0.78, w: 0.9, d: 0.86, n: 2.6 },
  ];
  const field = makeOcclusalField(cuspsFor(arch, toothType), m, distalSign, 0.05);
  const cap = { factors: [1, 0.8, 0.58, 0.36, 0.16], height: field };

  if (twoRoots) {
    const sections = profileToSections([{ t: -0.38, w: 0.64, d: 0.74, n: 2.3 }, ...crownProfile], m, distalSign);
    const len = m.rootLength - 0.5;
    const roots: RootSpec[] = [
      { x: 0, z: 0.24 * m.crownDepth, w: 0.6 * m.crownWidth, d: 0.36 * m.crownDepth, length: len * 0.96, tipDx: 0.8, tipDz: 1.0 },
      { x: 0, z: -0.24 * m.crownDepth, w: 0.6 * m.crownWidth, d: 0.36 * m.crownDepth, length: len, tipDx: 0.8, tipDz: -1.0 },
    ];
    return buildMultiRootTooth(sections, cap, roots, m, distalSign);
  }

  return buildSingleRootTooth({
    morphology: m,
    distalSign,
    profile: crownProfile,
    taper: [
      [0.2, 0.96],
      [0.5, 0.8],
      [0.8, 0.5],
      [0.95, 0.2],
      [1, 0.06],
    ],
    tip: { dx: arch === "maxillary" ? 1.1 : 0.7, dz: -0.3 },
    cap,
  });
}

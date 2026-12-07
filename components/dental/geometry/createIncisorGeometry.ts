import type { BufferGeometry } from "three";
import {
  buildSingleRootTooth,
  makeOcclusalField,
  type CrownProfilePoint,
  type Cusp,
  type ToothGeometryParams,
} from "./shared";

/**
 * Incisors: a trapezoidal, labially convex crown that thins into a straight incisal edge
 * (cingulum bulge at the cervical third on the lingual side), then one tapering root.
 * Maxillary centrals carry three faint mamelon bumps; mandibular incisors are narrow and flat-edged.
 * Lateral incisors are narrower, rounder and have a root that curves distally.
 */
export function createIncisorGeometry(p: ToothGeometryParams): BufferGeometry {
  const { toothType, arch, morphology: m, distalSign } = p;
  const lateral = toothType === "lateral-incisor";
  const lower = arch === "mandibular";

  const profile: CrownProfilePoint[] = lower
    ? [
        { t: 0, w: 0.7, d: 0.92, n: 2.4 },
        { t: 0.25, w: 0.8, d: 1.0, n: 2.5 },
        { t: 0.55, w: 0.92, d: 0.76, oz: 0.08, n: 2.7 },
        { t: 0.82, w: 1.0, d: 0.5, oz: 0.16, n: 3.0 },
        { t: 0.97, w: 1.0, d: 0.34, oz: 0.23, ox: lateral ? 0.03 : 0, n: 3.4 },
      ]
    : lateral
      ? [
          { t: 0, w: 0.64, d: 0.9, n: 2.2 },
          { t: 0.22, w: 0.82, d: 1.0, n: 2.3 },
          { t: 0.52, w: 0.94, d: 0.8, oz: 0.08, n: 2.4 },
          { t: 0.82, w: 1.0, d: 0.54, oz: 0.17, ox: 0.02, n: 2.6 },
          { t: 0.97, w: 0.98, d: 0.36, oz: 0.24, ox: 0.03, n: 2.9 },
        ]
      : [
          { t: 0, w: 0.66, d: 0.9, n: 2.4 },
          { t: 0.22, w: 0.82, d: 1.0, n: 2.5 },
          { t: 0.52, w: 0.95, d: 0.8, oz: 0.08, n: 2.8 },
          { t: 0.8, w: 1.0, d: 0.55, oz: 0.17, n: 3.0 },
          { t: 0.97, w: 1.0, d: 0.34, oz: 0.24, n: 3.4 },
        ];

  const mamelons: Cusp[] =
    arch === "maxillary"
      ? (lateral ? [-0.2, 0.2] : [-0.3, 0, 0.3]).map((x) => ({
          x,
          z: 0.24,
          h: 0.022,
          sx: 0.11,
          sz: 0.5,
        }))
      : [];

  return buildSingleRootTooth({
    morphology: m,
    distalSign,
    profile,
    taper: [
      [0.15, 0.97],
      [0.45, 0.82],
      [0.75, 0.55],
      [0.92, 0.25],
      [1, 0.06],
    ],
    tip: { dx: lateral && !lower ? 2.2 : 1.2, dz: -0.6 },
    cap: {
      factors: [1, 0.72, 0.42, 0.16],
      height: makeOcclusalField(mamelons, m, distalSign, 0),
    },
  });
}

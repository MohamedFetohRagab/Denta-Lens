import type { BufferGeometry } from "three";
import { buildSingleRootTooth, type CrownProfilePoint, type ToothGeometryParams } from "./shared";

/**
 * Canines: pentagonal outline in the labial view, a single pointed cusp (slightly mesial of the
 * centre, longer mesial slope) over a strong labial ridge, and the longest, thickest root.
 * The mandibular canine is narrower with a less pronounced cusp.
 */
export function createCanineGeometry(p: ToothGeometryParams): BufferGeometry {
  const { arch, morphology: m, distalSign } = p;
  const lower = arch === "mandibular";

  const profile: CrownProfilePoint[] = [
    { t: 0, w: lower ? 0.64 : 0.68, d: 0.88, n: 2.3 },
    { t: 0.25, w: lower ? 0.84 : 0.88, d: 1.0, n: 2.4 },
    { t: 0.55, w: 1.0, d: 0.96, oz: 0.01, n: 2.5 },
    { t: 0.8, w: lower ? 0.9 : 0.96, d: 0.8, oz: 0.05, n: 2.6 },
  ];
  const cuspRise = (lower ? 0.18 : 0.21) * m.crownHeight;

  return buildSingleRootTooth({
    morphology: m,
    distalSign,
    profile,
    taper: [
      [0.2, 0.97],
      [0.5, 0.84],
      [0.8, 0.52],
      [0.95, 0.2],
      [1, 0.06],
    ],
    tip: { dx: 1.0, dz: -0.5 },
    cap: {
      factors: [1, 0.78, 0.55, 0.34, 0.16],
      // Cusp tip sits slightly mesial (-distal) and on the labial side of the crown axis.
      tip: { x: -0.07 * m.crownWidth * distalSign, z: 0.03 * m.crownDepth },
      height: (_x, _z, f) => cuspRise * Math.pow(1 - f, 0.85),
    },
  });
}

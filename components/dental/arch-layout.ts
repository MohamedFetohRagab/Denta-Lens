import type { ArchType } from "./dental-types";

/**
 * Dental arch centre-line: a half ellipse (incisors → premolars/first molar) that continues
 * as a slightly converging straight segment (molars). Teeth are placed by ARC LENGTH, so each
 * tooth's real mesiodistal width determines where it sits - nothing is evenly spaced by hand.
 */
export interface ArchShape {
  /** Half inter-tooth-centre width of the ellipse (mm). */
  halfWidth: number;
  /** Anteroposterior radius of the ellipse (mm). */
  depth: number;
  /** Extra z shift (mm). The mandibular arch sits slightly behind the maxillary one (overjet). */
  zShift: number;
}

export const ARCH_SHAPES: Record<ArchType, ArchShape> = {
  maxillary: { halfWidth: 29, depth: 23, zShift: 0 },
  mandibular: { halfWidth: 25.5, depth: 20.5, zShift: -1.2 },
};

const SAMPLES = 256;
const CONVERGENCE = 0.07; // inward drift of the molar segment (mm per mm)

interface ArcTable {
  ts: number[];
  cum: number[];
  quarter: number;
}
const tables = new Map<ArchType, ArcTable>();

function getTable(arch: ArchType): ArcTable {
  const cached = tables.get(arch);
  if (cached) return cached;
  const { halfWidth: A, depth: B } = ARCH_SHAPES[arch];
  const ts: number[] = [];
  const cum: number[] = [];
  let len = 0;
  let px = 0;
  let pz = B;
  for (let i = 0; i <= SAMPLES; i++) {
    const t = (i / SAMPLES) * (Math.PI / 2);
    const x = A * Math.sin(t);
    const z = B * Math.cos(t);
    if (i > 0) len += Math.hypot(x - px, z - pz);
    ts.push(t);
    cum.push(len);
    px = x;
    pz = z;
  }
  const table = { ts, cum, quarter: len };
  tables.set(arch, table);
  return table;
}

export interface ArchSample {
  /** Position on the positive-X (patient-left) half; mirror x for the right side. */
  x: number;
  z: number;
  /** Unit tangent in the distal direction (also positive-X half). */
  tx: number;
  tz: number;
}

/** Point and distal tangent at arc length `s` (mm, >= 0) from the midline. */
export function sampleArch(arch: ArchType, s: number): ArchSample {
  const { halfWidth: A, depth: B, zShift } = ARCH_SHAPES[arch];
  const zc = -B * 0.55 + zShift;
  const table = getTable(arch);
  if (s <= table.quarter) {
    let lo = 0;
    let hi = SAMPLES;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if ((table.cum[mid] ?? 0) < s) lo = mid;
      else hi = mid;
    }
    const c0 = table.cum[lo] ?? 0;
    const c1 = table.cum[hi] ?? c0 + 1;
    const f = (s - c0) / (c1 - c0 || 1);
    const t = (table.ts[lo] ?? 0) + f * ((table.ts[hi] ?? 0) - (table.ts[lo] ?? 0));
    const tx = A * Math.cos(t);
    const tz = -B * Math.sin(t);
    const n = Math.hypot(tx, tz) || 1;
    return { x: A * Math.sin(t), z: B * Math.cos(t) + zc, tx: tx / n, tz: tz / n };
  }
  const d = s - table.quarter;
  const n = Math.hypot(CONVERGENCE, 1);
  return { x: A - CONVERGENCE * d, z: zc - d, tx: -CONVERGENCE / n, tz: -1 / n };
}

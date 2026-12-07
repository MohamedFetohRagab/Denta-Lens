import { sampleArch } from "./arch-layout";
import type {
  ArchType,
  DistalSign,
  ToothClass,
  ToothData,
  ToothMorphology,
  ToothSide,
  ToothType,
  Vec3,
} from "./dental-types";

/** Mesial → distal order within one quadrant (index 1..8). */
export const TOOTH_TYPE_ORDER: readonly ToothType[] = [
  "central-incisor",
  "lateral-incisor",
  "canine",
  "first-premolar",
  "second-premolar",
  "first-molar",
  "second-molar",
  "third-molar",
];

const TYPE_META: Record<ToothType, { label: string; cls: ToothClass }> = {
  "central-incisor": { label: "Central Incisor", cls: "incisor" },
  "lateral-incisor": { label: "Lateral Incisor", cls: "incisor" },
  canine: { label: "Canine", cls: "canine" },
  "first-premolar": { label: "First Premolar", cls: "premolar" },
  "second-premolar": { label: "Second Premolar", cls: "premolar" },
  "first-molar": { label: "First Molar", cls: "molar" },
  "second-molar": { label: "Second Molar", cls: "molar" },
  "third-molar": { label: "Third Molar", cls: "molar" },
};

export function toothTypeLabel(type: ToothType): string {
  return TYPE_META[type].label;
}

/** Typical average dimensions (mm), after standard dental-anatomy references (Wheeler / Nelson). */
const MORPHOLOGY: Record<ArchType, Record<ToothType, ToothMorphology>> = {
  maxillary: {
    "central-incisor": { crownHeight: 10.5, crownWidth: 8.5, crownDepth: 7.0, rootLength: 13, rootCount: 1 },
    "lateral-incisor": { crownHeight: 9.0, crownWidth: 6.5, crownDepth: 6.0, rootLength: 13, rootCount: 1 },
    canine: { crownHeight: 10.0, crownWidth: 7.5, crownDepth: 8.0, rootLength: 17, rootCount: 1 },
    "first-premolar": { crownHeight: 8.5, crownWidth: 7.0, crownDepth: 9.0, rootLength: 14, rootCount: 2 },
    "second-premolar": { crownHeight: 8.5, crownWidth: 6.5, crownDepth: 9.0, rootLength: 14, rootCount: 1 },
    "first-molar": { crownHeight: 7.5, crownWidth: 10.0, crownDepth: 11.0, rootLength: 12.5, rootCount: 3 },
    "second-molar": { crownHeight: 7.0, crownWidth: 9.0, crownDepth: 11.0, rootLength: 11.5, rootCount: 3 },
    "third-molar": { crownHeight: 6.5, crownWidth: 8.5, crownDepth: 10.0, rootLength: 10.5, rootCount: 1 },
  },
  mandibular: {
    "central-incisor": { crownHeight: 9.0, crownWidth: 5.0, crownDepth: 6.0, rootLength: 12.5, rootCount: 1 },
    "lateral-incisor": { crownHeight: 9.5, crownWidth: 5.5, crownDepth: 6.5, rootLength: 14, rootCount: 1 },
    canine: { crownHeight: 11.0, crownWidth: 7.0, crownDepth: 7.5, rootLength: 16, rootCount: 1 },
    "first-premolar": { crownHeight: 8.5, crownWidth: 7.0, crownDepth: 7.5, rootLength: 14, rootCount: 1 },
    "second-premolar": { crownHeight: 8.0, crownWidth: 7.0, crownDepth: 8.0, rootLength: 14.5, rootCount: 1 },
    "first-molar": { crownHeight: 7.5, crownWidth: 11.0, crownDepth: 10.5, rootLength: 14, rootCount: 2 },
    "second-molar": { crownHeight: 7.0, crownWidth: 10.5, crownDepth: 10.0, rootLength: 13, rootCount: 2 },
    "third-molar": { crownHeight: 7.0, crownWidth: 10.0, crownDepth: 9.5, rootLength: 11, rootCount: 1 },
  },
};

const DESCRIPTIONS: Record<ArchType, Record<ToothType, string>> = {
  maxillary: {
    "central-incisor": "Broad front cutting tooth with one root.",
    "lateral-incisor": "Narrower upper front tooth with one slender root.",
    canine: "Pointed single-cusp tooth with the longest root.",
    "first-premolar": "Two-cusp upper premolar, usually with two roots.",
    "second-premolar": "Two near-equal cusps and one root.",
    "first-molar": "Largest upper molar with four cusps and three roots.",
    "second-molar": "Four-cusp upper molar with three closer roots.",
    "third-molar": "Upper wisdom tooth with short, often fused roots.",
  },
  mandibular: {
    "central-incisor": "Smallest tooth; narrow front crown with one root.",
    "lateral-incisor": "Slightly wider lower front incisor with one root.",
    canine: "Slender pointed lower tooth with one long root.",
    "first-premolar": "Large outer cusp, small inner cusp, one root.",
    "second-premolar": "Usually three cusps with one root.",
    "first-molar": "Largest lower tooth with five cusps and two roots.",
    "second-molar": "Four-cusp lower molar with two roots.",
    "third-molar": "Lower wisdom tooth; short crown and often fused roots.",
  },
};

/** Labio/buccolingual inclination (rad, rotation about the arch tangent). See DentalArch notes. */
const TILT: Record<ArchType, Record<ToothType, number>> = {
  maxillary: {
    "central-incisor": -0.2,
    "lateral-incisor": -0.28,
    canine: -0.12,
    "first-premolar": 0.06,
    "second-premolar": 0.08,
    "first-molar": 0.12,
    "second-molar": 0.16,
    "third-molar": 0.18,
  },
  mandibular: {
    "central-incisor": 0.06,
    "lateral-incisor": 0.06,
    canine: 0.02,
    "first-premolar": -0.1,
    "second-premolar": -0.16,
    "first-molar": -0.2,
    "second-molar": -0.28,
    "third-molar": -0.32,
  },
};

/** Vertical overlap (maxillary teeth only) and cusp/fossa interdigitation per tooth type (mm). */
const OVERBITE: Record<ToothType, number> = {
  "central-incisor": 1.8,
  "lateral-incisor": 1.8,
  canine: 1.0,
  "first-premolar": 0.4,
  "second-premolar": 0.2,
  "first-molar": 0,
  "second-molar": 0,
  "third-molar": 0,
};
const INTERMESH: Record<ToothType, number> = {
  "central-incisor": 0,
  "lateral-incisor": 0,
  canine: 0.15,
  "first-premolar": 0.25,
  "second-premolar": 0.25,
  "first-molar": 0.3,
  "second-molar": 0.3,
  "third-molar": 0.3,
};

/** Gentle curve of Spee: the posterior occlusal plane rises. Applied to both arches so they stay in contact. */
function curveOfSpee(s: number): number {
  const u = Math.min(1, Math.max(0, (s - 25) / 32));
  return 1.3 * Math.pow(u, 1.5);
}

function universalNumber(arch: ArchType, side: ToothSide, index: number): number {
  if (arch === "maxillary") return side === "right" ? 9 - index : 8 + index;
  return side === "left" ? 25 - index : 24 + index;
}

function fdiNumber(arch: ArchType, side: ToothSide, index: number): string {
  const quadrant = arch === "maxillary" ? (side === "right" ? 1 : 2) : side === "left" ? 3 : 4;
  return `${quadrant}${index}`;
}

function palmer(arch: ArchType, side: ToothSide, index: number): string {
  return `${arch === "maxillary" ? "U" : "L"}${side === "right" ? "R" : "L"}${index}`;
}

const titleCase = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function buildDentition(): ToothData[] {
  const teeth: ToothData[] = [];
  const arches: ArchType[] = ["maxillary", "mandibular"];
  const sides: ToothSide[] = ["right", "left"];

  for (const arch of arches) {
    for (const side of sides) {
      const sigma = side === "left" ? 1 : -1;
      const distalSign = ((side === "left" ? 1 : -1) * (arch === "maxillary" ? -1 : 1)) as DistalSign;
      let cursor = 0;

      TOOTH_TYPE_ORDER.forEach((toothType, i) => {
        const index = i + 1;
        const morphology = MORPHOLOGY[arch][toothType];
        const centre = cursor + morphology.crownWidth / 2;
        cursor += morphology.crownWidth;

        const p = sampleArch(arch, centre);
        // Frame +X points distally on the left side and mesially on the right side, +Z is outward.
        const vx = side === "left" ? sigma * p.tx : -sigma * p.tx;
        const vz = side === "left" ? p.tz : -p.tz;
        const yaw = Math.atan2(-vz, vx);

        const crown = morphology.crownHeight;
        const spee = curveOfSpee(centre);
        const pivotY =
          arch === "maxillary"
            ? crown - INTERMESH[toothType] - OVERBITE[toothType] + spee
            : -(crown - INTERMESH[toothType]) + spee;

        const position: Vec3 = [sigma * p.x, pivotY, p.z];
        const rotation: Vec3 = [TILT[arch][toothType], yaw, arch === "maxillary" ? Math.PI : 0];
        const anchorY = pivotY + (arch === "maxillary" ? -crown * 0.5 : crown * 0.5);
        const label = TYPE_META[toothType].label;
        const archLabel = titleCase(arch);

        teeth.push({
          id: `${arch}-${side}-${toothType}`,
          name: `${archLabel} ${titleCase(side)} ${label}`,
          commonName: `${arch === "maxillary" ? "Upper" : "Lower"} ${titleCase(side)} ${label}`,
          arch,
          side,
          toothType,
          toothClass: TYPE_META[toothType].cls,
          universalNumber: universalNumber(arch, side, index),
          fdiNumber: fdiNumber(arch, side, index),
          palmerNotation: palmer(arch, side, index),
          anatomicalDescription: DESCRIPTIONS[arch][toothType],
          position,
          rotation,
          scale: [1, 1, 1],
          anchor: [position[0], anchorY, position[2]],
          archArcLength: centre,
          morphology,
          distalSign,
        });
      });
    }
  }
  return teeth.sort((a, b) => a.universalNumber - b.universalNumber);
}

/** All 32 permanent teeth, ordered by Universal number (1 → 32). */
export const TEETH: readonly ToothData[] = buildDentition();

export const TOOTH_BY_ID: ReadonlyMap<string, ToothData> = new Map(TEETH.map((t) => [t.id, t]));

export function getTeethByArch(arch: ArchType): ToothData[] {
  return TEETH.filter((t) => t.arch === arch);
}

/**
 * Shared types for the dental model.
 *
 * VIEWING CONVENTION
 * ------------------
 * All "left" / "right" values are the PATIENT's anatomical left / right, never the viewer's.
 * World axes: +Y = superior, +Z = anterior (patient faces +Z, i.e. looks at the default camera),
 * +X = patient's LEFT (so the patient's right appears on the viewer's left in the front view,
 * exactly like a clinical chart or a face-to-face patient).
 * Units: 1 world unit = 1 millimetre.
 */

export type ArchType = "maxillary" | "mandibular";
export type ToothSide = "left" | "right";

export type ToothType =
  | "central-incisor"
  | "lateral-incisor"
  | "canine"
  | "first-premolar"
  | "second-premolar"
  | "first-molar"
  | "second-molar"
  | "third-molar";

export type ToothClass = "incisor" | "canine" | "premolar" | "molar";

export type Vec3 = [number, number, number];

/** +1 / -1: sign of the distal direction along the tooth's local X axis (see geometry/shared.ts). */
export type DistalSign = 1 | -1;

/** Modelled dimensions in millimetres (typical textbook averages, not patient-specific). */
export interface ToothMorphology {
  crownHeight: number;
  /** Mesiodistal crown width. */
  crownWidth: number;
  /** Buccolingual / faciolingual crown depth. */
  crownDepth: number;
  rootLength: number;
  rootCount: number;
}

export interface ToothData {
  id: string;
  name: string;
  commonName: string;
  arch: ArchType;
  side: ToothSide;
  toothType: ToothType;
  toothClass: ToothClass;
  /** Universal Numbering System, 1-32. */
  universalNumber: number;
  /** FDI two-digit notation, e.g. "11". */
  fdiNumber: string;
  /** Palmer-style quadrant + position, e.g. "UR1" (upper right, position 1). */
  palmerNotation: string;
  anatomicalDescription: string;
  /** World position of the cemento-enamel junction centre. */
  position: Vec3;
  /** Euler angles (radians), order "YXZ". */
  rotation: Vec3;
  scale: Vec3;
  /** World-space anchor (arch-local) for tooltips and labels. */
  anchor: Vec3;
  /** Arc length (mm) of the tooth centre from the midline along the arch. */
  archArcLength: number;
  morphology: ToothMorphology;
  distalSign: DistalSign;
}

export type LabelMode = "off" | "universal" | "fdi";
export type CameraPresetKey = "reset" | "front" | "top" | "bottom" | "left" | "right";
export interface CameraRequest {
  preset: CameraPresetKey;
  /** Incremented on every request so re-selecting the same preset re-triggers the animation. */
  nonce: number;
  immediate?: boolean;
}
export interface ArchVisibility {
  maxillary: boolean;
  mandibular: boolean;
}

export interface HumanDentition3DProps {
  className?: string;
  /** CSS height of the 3D viewport. Default: "min(72vh, 720px)". */
  viewportHeight?: string;
  initialLabelMode?: LabelMode;
  initialShowGingiva?: boolean;
  initialSelectedId?: string | null;
  showInfoPanel?: boolean;
  onSelectionChange?: (tooth: ToothData | null) => void;
  onHoverChange?: (tooth: ToothData | null) => void;
}

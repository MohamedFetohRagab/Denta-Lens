import type { BufferGeometry } from "three";
import type { ToothData } from "../dental-types";
import { createCanineGeometry } from "./createCanineGeometry";
import { createIncisorGeometry } from "./createIncisorGeometry";
import { createMolarGeometry } from "./createMolarGeometry";
import { createPremolarGeometry } from "./createPremolarGeometry";

export { createCanineGeometry, createIncisorGeometry, createMolarGeometry, createPremolarGeometry };

export function createToothGeometry(tooth: ToothData): BufferGeometry {
  const params = {
    toothType: tooth.toothType,
    arch: tooth.arch,
    morphology: tooth.morphology,
    distalSign: tooth.distalSign,
  };
  switch (tooth.toothClass) {
    case "incisor":
      return createIncisorGeometry(params);
    case "canine":
      return createCanineGeometry(params);
    case "premolar":
      return createPremolarGeometry(params);
    case "molar":
      return createMolarGeometry(params);
  }
}

export function createDentitionGeometries(teeth: readonly ToothData[]): Map<string, BufferGeometry> {
  return new Map(teeth.map((t) => [t.id, createToothGeometry(t)]));
}

export function disposeGeometries(geometries: Iterable<BufferGeometry>): void {
  for (const g of geometries) g.dispose();
}

"use client";

import { useEffect, useMemo } from "react";
import { CatmullRomCurve3, MeshPhysicalMaterial, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { sampleArch } from "./arch-layout";
import type { ArchType, ToothData } from "./dental-types";

const RADIUS = 5.6;

/** Simple procedural gum band following the arch and the local CEJ height. Optional overlay. */
export function Gingiva({ arch, teeth }: { arch: ArchType; teeth: readonly ToothData[] }) {
  const assets = useMemo(() => {
    const sorted = [...teeth]
      .map((t) => ({ s: (t.side === "left" ? 1 : -1) * t.archArcLength, y: t.position[1], w: t.morphology.crownWidth }))
      .sort((a, b) => a.s - b.s);
    const sMax = Math.max(...sorted.map((t) => Math.abs(t.s) + t.w / 2));
    const pivotAt = (s: number): number => {
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      if (!first || !last) return 0;
      if (s <= first.s) return first.y;
      if (s >= last.s) return last.y;
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i];
        const b = sorted[i + 1];
        if (a && b && s >= a.s && s <= b.s) return a.y + ((s - a.s) / (b.s - a.s)) * (b.y - a.y);
      }
      return last.y;
    };
    const dir = arch === "maxillary" ? 1 : -1;
    const points: Vector3[] = [];
    for (let s = -sMax; s <= sMax + 0.01; s += 2.5) {
      const p = sampleArch(arch, Math.abs(s));
      points.push(new Vector3(Math.sign(s || 1) * p.x, pivotAt(s) + dir * (RADIUS - 0.4), p.z));
    }
    const curve = new CatmullRomCurve3(points, false, "centripetal");
    const tube = new TubeGeometry(curve, 180, RADIUS, 20, false);
    const capGeo = new SphereGeometry(RADIUS, 20, 14);
    const material = new MeshPhysicalMaterial({
      color: "#d98a90",
      roughness: 0.55,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
    });
    return { tube, capGeo, material, start: points[0] as Vector3, end: points[points.length - 1] as Vector3 };
  }, [arch, teeth]);

  useEffect(
    () => () => {
      assets.tube.dispose();
      assets.capGeo.dispose();
      assets.material.dispose();
    },
    [assets],
  );

  return (
    <group name={`${arch}-gingiva`}>
      <mesh geometry={assets.tube} material={assets.material} raycast={() => null} />
      <mesh geometry={assets.capGeo} material={assets.material} position={assets.start} raycast={() => null} />
      <mesh geometry={assets.capGeo} material={assets.material} position={assets.end} raycast={() => null} />
    </group>
  );
}

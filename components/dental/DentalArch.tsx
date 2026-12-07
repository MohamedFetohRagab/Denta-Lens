"use client";

import { memo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { BufferGeometry, Group } from "three";
import { Gingiva } from "./Gingiva";
import { Tooth } from "./Tooth";
import type { ArchType, LabelMode, ToothData } from "./dental-types";
import styles from "./HumanDentition3D.module.css";

export interface DentalArchProps {
  arch: ArchType;
  teeth: readonly ToothData[];
  geometries: ReadonlyMap<string, BufferGeometry>;
  hoveredId: string | null;
  selectedId: string | null;
  labelMode: LabelMode;
  showGingiva: boolean;
  visible: boolean;
  /** Target vertical offset of the whole arch (mm) - used to separate the jaws. */
  yOffset: number;
  onHoverStart: (id: string) => void;
  onHoverEnd: (id: string) => void;
  onSelect: (id: string) => void;
}

function DentalArchImpl(props: DentalArchProps) {
  const { arch, teeth, geometries, hoveredId, selectedId, labelMode, showGingiva, visible, yOffset } = props;
  const group = useRef<Group>(null);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const diff = yOffset - g.position.y;
    g.position.y = Math.abs(diff) < 0.01 ? yOffset : g.position.y + diff * Math.min(1, dt * 6);
  });

  return (
    <group ref={group} name={`${arch}-arch`}>
      {visible && (
        <>
          {teeth.map((tooth) => {
            const geometry = geometries.get(tooth.id);
            if (!geometry) return null;
            return (
              <Tooth
                key={tooth.id}
                tooth={tooth}
                geometry={geometry}
                hovered={tooth.id === hoveredId}
                selected={tooth.id === selectedId}
                onHoverStart={props.onHoverStart}
                onHoverEnd={props.onHoverEnd}
                onSelect={props.onSelect}
              />
            );
          })}
          {showGingiva && <Gingiva arch={arch} teeth={teeth} />}
          {labelMode !== "off" &&
            teeth.map((tooth) => (
              <Html
                key={`label-${tooth.id}`}
                position={tooth.anchor}
                center
                distanceFactor={120}
                zIndexRange={[20, 0]}
                style={{ pointerEvents: "none" }}
                wrapperClass={styles.htmlWrapper}
              >
                <span className={styles.toothLabel} data-active={tooth.id === selectedId}>
                  {labelMode === "universal" ? tooth.universalNumber : tooth.fdiNumber}
                </span>
              </Html>
            ))}
        </>
      )}
    </group>
  );
}

export const DentalArch = memo(DentalArchImpl);

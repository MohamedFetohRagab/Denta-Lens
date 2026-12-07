"use client";

import { memo, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  Color,
  DoubleSide,
  Euler,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Group,
} from "three";
import type { ToothData } from "./dental-types";

const HOVER_COLOR = new Color("#4f9dff");
const SELECT_COLOR = new Color("#12b886");
const CLICK_DRAG_TOLERANCE_PX = 4;

/** How far (mm) a tooth pops out of its socket on hover / while selected. */
const HOVER_LIFT_MM = 1.8;
const SELECTED_LIFT_MM = 0.9;

/**
 * Invisible, never-moving twin of every tooth. Pointer events are handled on this proxy, so the
 * visible tooth can pop out without flickering hover on/off as it moves under a still cursor.
 */
const HIT_MATERIAL = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });

export interface ToothProps {
  tooth: ToothData;
  geometry: BufferGeometry;
  hovered: boolean;
  selected: boolean;
  onHoverStart: (id: string) => void;
  onHoverEnd: (id: string) => void;
  onSelect: (id: string) => void;
}

/** One independently identifiable, hoverable and selectable tooth. */
function ToothImpl({ tooth, geometry, hovered, selected, onHoverStart, onHoverEnd, onSelect }: ToothProps) {
  // Subtle natural tint variation per tooth; material instance is held via ref for R3F disposal & frame updates.
  const baseColor = useMemo(() => {
    const v = ((tooth.universalNumber * 37) % 11) / 11 - 0.5; // deterministic, -0.5..0.5
    return new Color().setHSL(0.11, 0.2 + 0.08 * v, 0.965 + 0.03 * v);
  }, [tooth.universalNumber]);

  const rotation = useMemo(
    () => new Euler(tooth.rotation[0], tooth.rotation[1], tooth.rotation[2], "YXZ"),
    [tooth.rotation],
  );

  /** Pop-out direction: out of the socket along the crown axis, plus a little towards the cheek/lip. */
  const liftDir = useMemo(() => {
    const q = new Quaternion().setFromEuler(rotation);
    const crown = new Vector3(0, 1, 0).applyQuaternion(q);
    const outward = new Vector3(0, 0, 1).applyQuaternion(q);
    return crown.addScaledVector(outward, 0.6).normalize();
  }, [rotation]);

  const group = useRef<Group>(null);
  const materialRef = useRef<MeshPhysicalMaterial>(null);
  const anim = useRef({ lift: 0, glow: 0, color: new Color() });

  useFrame((_, dt) => {
    const a = anim.current;
    const k = Math.min(1, dt * 14);

    // Pop-out (hover wins over the smaller persistent lift of the selected tooth).
    const liftTarget = hovered ? HOVER_LIFT_MM : selected ? SELECTED_LIFT_MM : 0;
    if (a.lift !== liftTarget) {
      a.lift += (liftTarget - a.lift) * k;
      if (Math.abs(liftTarget - a.lift) < 0.005) a.lift = liftTarget;
      group.current?.position.set(
        tooth.position[0] + liftDir.x * a.lift,
        tooth.position[1] + liftDir.y * a.lift,
        tooth.position[2] + liftDir.z * a.lift,
      );
    }

    // Hover and selection are independent: selection wins the colour, hover adds a little extra glow.
    const glowTarget = selected ? (hovered ? 0.6 : 0.46) : hovered ? 0.34 : 0;
    if (glowTarget > 0) a.color.copy(selected ? SELECT_COLOR : HOVER_COLOR);
    if (a.glow !== glowTarget && materialRef.current) {
      a.glow += (glowTarget - a.glow) * k;
      if (Math.abs(glowTarget - a.glow) < 0.002) a.glow = glowTarget;
      materialRef.current.emissive.copy(a.color);
      materialRef.current.emissiveIntensity = a.glow;
    }
  });

  return (
    <>
      {/* Visible tooth: moves, but is not pickable. */}
      <group ref={group} position={tooth.position}>
        <mesh
          name={tooth.id}
          geometry={geometry}
          rotation={rotation}
          scale={tooth.scale}
          raycast={() => null}
        >
          <meshPhysicalMaterial
            ref={materialRef}
            vertexColors
            color={baseColor}
            roughness={0.4}
            metalness={0}
            clearcoat={0.28}
            clearcoatRoughness={0.42}
            envMapIntensity={0.7}
            emissive="#000000"
          />
        </mesh>
      </group>

      {/* Static pick proxy. */}
      <mesh
        geometry={geometry}
        material={HIT_MATERIAL}
        position={tooth.position}
        rotation={rotation}
        scale={tooth.scale}
        userData={{ toothId: tooth.id }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHoverStart(tooth.id);
        }}
        onPointerOut={() => onHoverEnd(tooth.id)}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // it was an orbit drag, not a click
          onSelect(tooth.id);
        }}
      />
    </>
  );
}

export const Tooth = memo(ToothImpl);

"use client";

import { useEffect, useMemo, useRef, type ElementRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Quaternion, Vector3 } from "three";
import type { CameraPresetKey, CameraRequest, Vec3 } from "./dental-types";
import styles from "./HumanDentition3D.module.css";

interface CameraPreset {
  label: string;
  position: Vec3;
  target: Vec3;
}

/** The model is centred near (0, 0, -8); distances are in mm. */
const TARGET: Vec3 = [0, 0, -8];

export const CAMERA_PRESETS: Record<CameraPresetKey, CameraPreset> = {
  reset: { label: "Reset", position: [100, 58, 92], target: TARGET },
  front: { label: "Front", position: [0, 6, 162], target: TARGET },
  // Camera sits a hair behind/in front of the vertical so "anterior" stays at the top of the screen.
  top: { label: "Top / Occlusal", position: [0, 170, -8.6], target: TARGET },
  bottom: { label: "Bottom", position: [0, -170, -7.4], target: TARGET },
  left: { label: "Left", position: [170, 6, -8], target: TARGET },
  right: { label: "Right", position: [-170, 6, -8], target: TARGET },
};

export const INITIAL_CAMERA_POSITION = CAMERA_PRESETS.reset.position;
export const INITIAL_CAMERA_TARGET = CAMERA_PRESETS.reset.target;

const easeInOutCubic = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface Animation {
  t: number;
  duration: number;
  fromDir: Vector3;
  fromRadius: number;
  fromTarget: Vector3;
  toDir: Vector3;
  toRadius: number;
  toTarget: Vector3;
}

/** OrbitControls plus smooth, interruptible animated camera presets. Must live inside <Canvas>. */
export function CameraRig({ request }: { request: CameraRequest }) {
  const controls = useRef<ElementRef<typeof OrbitControls>>(null);
  const camera = useThree((s) => s.camera);
  const anim = useRef<Animation | null>(null);
  const tmp = useMemo(() => ({ dir: new Vector3(), q: new Quaternion(), qi: new Quaternion() }), []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const preset = CAMERA_PRESETS[request.preset];
    const toTarget = new Vector3(...preset.target);
    const toOffset = new Vector3(...preset.position).sub(toTarget);
    const fromOffset = camera.position.clone().sub(c.target);
    anim.current = {
      t: 0,
      duration: request.immediate ? 0.001 : 1.1,
      fromDir: fromOffset.clone().normalize(),
      fromRadius: fromOffset.length(),
      fromTarget: c.target.clone(),
      toDir: toOffset.clone().normalize(),
      toRadius: toOffset.length(),
      toTarget,
    };
  }, [request, camera]);

  // Any user gesture cancels a running animation.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const cancel = () => {
      anim.current = null;
    };
    c.addEventListener("start", cancel);
    return () => c.removeEventListener("start", cancel);
  }, []);

  useFrame((_, dt) => {
    const a = anim.current;
    const c = controls.current;
    if (!a || !c) return;
    a.t = Math.min(1, a.t + dt / a.duration);
    const e = easeInOutCubic(a.t);
    c.target.lerpVectors(a.fromTarget, a.toTarget, e);
    tmp.q.setFromUnitVectors(a.fromDir, a.toDir);
    tmp.qi.identity().slerp(tmp.q, e);
    tmp.dir.copy(a.fromDir).applyQuaternion(tmp.qi);
    const radius = a.fromRadius + (a.toRadius - a.fromRadius) * e;
    camera.position.copy(c.target).addScaledVector(tmp.dir, radius);
    c.update();
    if (a.t >= 1) anim.current = null;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={INITIAL_CAMERA_TARGET}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      zoomSpeed={0.8}
      panSpeed={0.7}
      enablePan
      screenSpacePanning
      minDistance={55}
      maxDistance={330}
    />
  );
}

const BUTTON_ORDER: CameraPresetKey[] = ["front", "top", "bottom", "left", "right", "reset"];

/** Regular DOM buttons for the camera presets (outside the canvas). */
export function CameraPresetBar({
  active,
  onSelect,
}: {
  active: CameraPresetKey | null;
  onSelect: (key: CameraPresetKey) => void;
}) {
  return (
    <div className={styles.segmented} role="group" aria-label="Camera views">
      {BUTTON_ORDER.map((key) => (
        <button
          key={key}
          type="button"
          className={styles.segButton}
          data-active={active === key}
          onClick={() => onSelect(key)}
        >
          {CAMERA_PRESETS[key].label}
        </button>
      ))}
    </div>
  );
}

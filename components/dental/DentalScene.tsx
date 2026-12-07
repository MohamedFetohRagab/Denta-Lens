"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { CameraRig, INITIAL_CAMERA_POSITION } from "./CameraControls";
import { DentalArch } from "./DentalArch";
import { getTeethByArch, TEETH, TOOTH_BY_ID } from "./dental-data";
import type {
  ArchVisibility,
  CameraRequest,
  LabelMode,
  ToothData,
} from "./dental-types";
import {
  createDentitionGeometries,
  disposeGeometries,
} from "./geometry";

export interface DentalSceneProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onHoverChange?: (tooth: ToothData | null) => void;
  labelMode: LabelMode;
  showGingiva: boolean;
  separated: boolean;
  visibility: ArchVisibility;
  cameraRequest: CameraRequest;
}

const JAW_SEPARATION_MM = 20;

const UPPER = getTeethByArch("maxillary");
const LOWER = getTeethByArch("mandibular");

export default function DentalScene({
  selectedId,
  onSelect,
  onHoverChange,
  labelMode,
  showGingiva,
  separated,
  visibility,
  cameraRequest,
}: DentalSceneProps) {
  // Geometry is generated once; disposed when the scene unmounts.
  const geometries = useMemo(() => createDentitionGeometries(TEETH), []);
  useEffect(() => () => disposeGeometries(geometries.values()), [geometries]);

  // Hover state is isolated here, so only the two arch groups re-render when it changes.
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleHoverStart = useCallback(
    (id: string) => {
      setHoveredId(id);
      document.body.style.cursor = "pointer";
      onHoverChange?.(TOOTH_BY_ID.get(id) ?? null);
    },
    [onHoverChange],
  );
  // Moving A → B fires over(B) before out(A): only clear when the leaving tooth is still the hovered one.
  const handleHoverEnd = useCallback(
    (id: string) => {
      setHoveredId((cur) => {
        if (cur !== id) return cur;
        document.body.style.cursor = "";
        onHoverChange?.(null);
        return null;
      });
    },
    [onHoverChange],
  );
  const handleSelect = useCallback(
    (id: string) => onSelect(id === selectedId ? null : id),
    [onSelect, selectedId],
  );

  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  const half = separated ? JAW_SEPARATION_MM / 2 : 0;

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{
        position: INITIAL_CAMERA_POSITION,
        fov: 32,
        near: 1,
        far: 1500,
      }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => onSelect(null)}
      style={{ touchAction: "none" }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.35} />
        <hemisphereLight args={["#ffffff", "#9aa4b5", 0.55]} />
        <directionalLight position={[80, 120, 100]} intensity={1.5} />
        <directionalLight
          position={[-100, 40, 60]}
          intensity={0.6}
          color="#dce8ff"
        />
        <directionalLight
          position={[0, -70, -120]}
          intensity={0.45}
          color="#fff1dd"
        />

        {/* Procedural studio environment: soft reflections without downloading an HDR file. */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#6a707c"]} />
          <Lightformer
            form="rect"
            intensity={2.4}
            position={[0, 60, 60]}
            scale={[140, 50, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            position={[-90, 10, 30]}
            rotation-y={Math.PI / 2}
            scale={[90, 60, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            position={[90, 10, 30]}
            rotation-y={-Math.PI / 2}
            scale={[90, 60, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.8}
            position={[0, -50, -60]}
            rotation-x={Math.PI / 2}
            scale={[140, 60, 1]}
          />
        </Environment>

        <group position={[0, 0, 0]}>
          <DentalArch
            arch="maxillary"
            teeth={UPPER}
            geometries={geometries}
            hoveredId={hoveredId}
            selectedId={selectedId}
            labelMode={labelMode}
            showGingiva={showGingiva}
            visible={visibility.maxillary}
            yOffset={half}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onSelect={handleSelect}
          />
          <DentalArch
            arch="mandibular"
            teeth={LOWER}
            geometries={geometries}
            hoveredId={hoveredId}
            selectedId={selectedId}
            labelMode={labelMode}
            showGingiva={showGingiva}
            visible={visibility.mandibular}
            yOffset={-half}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onSelect={handleSelect}
          />
        </group>

        <ContactShadows
          position={[0, -48, -8]}
          opacity={0.3}
          scale={220}
          blur={2.6}
          far={80}
          resolution={512}
          frames={1}
        />
      </Suspense>
      <CameraRig request={cameraRequest} />
    </Canvas>
  );
}

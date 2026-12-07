"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { CameraPresetBar } from "./CameraControls";
import DentalScene from "./DentalScene";
import { TOOTH_BY_ID } from "./dental-data";
import type {
  ArchVisibility,
  CameraPresetKey,
  CameraRequest,
  HumanDentition3DProps,
  LabelMode,
  ToothData,
} from "./dental-types";
import { ToothInfoPanel } from "./ToothInfoPanel";
import styles from "./HumanDentition3D.module.css";

const BOTH: ArchVisibility = { maxillary: true, mandibular: true };

let cachedWebGL: boolean | null = null;
function hasWebGL(): boolean {
  if (cachedWebGL !== null) return cachedWebGL;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGL = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

const subscribeNoop = () => () => {};
const getServerWebGL = () => null;

const LABEL_OPTIONS: Array<{ value: LabelMode; label: string }> = [
  { value: "off", label: "Off" },
  { value: "universal", label: "Universal" },
  { value: "fdi", label: "FDI" },
];

export default function HumanDentition3DClient({
  className,
  viewportHeight = "min(72vh, 720px)",
  initialLabelMode = "off",
  initialShowGingiva = false,
  initialSelectedId = null,
  showInfoPanel = true,
  onSelectionChange,
  onHoverChange,
}: HumanDentition3DProps) {
  const webgl = useSyncExternalStore(subscribeNoop, hasWebGL, getServerWebGL);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [labelMode, setLabelMode] = useState<LabelMode>(initialLabelMode);
  const [showGingiva, setShowGingiva] = useState(initialShowGingiva);
  const [separated, setSeparated] = useState(false);
  const [visibility, setVisibility] = useState<ArchVisibility>(BOTH);
  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({ preset: "reset", nonce: 0, immediate: true });
  const [activePreset, setActivePreset] = useState<CameraPresetKey | null>("reset");
  const nonce = useRef(0);

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      onSelectionChange?.(id ? (TOOTH_BY_ID.get(id) ?? null) : null);
    },
    [onSelectionChange],
  );

  const choosePreset = useCallback((preset: CameraPresetKey) => {
    nonce.current += 1;
    setActivePreset(preset);
    setCameraRequest({ preset, nonce: nonce.current });
    // Looking down the occlusal plane only makes sense with the opposing arch out of the way.
    setVisibility(
      preset === "top"
        ? { maxillary: false, mandibular: true }
        : preset === "bottom"
          ? { maxillary: true, mandibular: false }
          : BOTH,
    );
  }, []);

  const selectedTooth: ToothData | null = selectedId ? (TOOTH_BY_ID.get(selectedId) ?? null) : null;

  return (
    <section className={`${styles.root} ${className ?? ""}`} aria-label="Interactive 3D human dentition">
      <div className={styles.toolbar}>
        <CameraPresetBar active={activePreset} onSelect={choosePreset} />
        <div className={styles.options}>
          <div className={styles.optionGroup}>
            <span className={styles.optionLabel}>Numbers</span>
            <div className={styles.segmented} role="group" aria-label="Tooth number labels">
              {LABEL_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className={styles.segButton}
                  data-active={labelMode === o.value}
                  onClick={() => setLabelMode(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <label className={styles.check}>
            <input type="checkbox" checked={separated} onChange={(e) => setSeparated(e.target.checked)} /> Separate jaws
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={showGingiva} onChange={(e) => setShowGingiva(e.target.checked)} /> Gingiva
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={visibility.maxillary}
              onChange={(e) => {
                setVisibility((v) => ({ ...v, maxillary: e.target.checked }));
                setActivePreset(null);
              }}
            />{" "}
            Upper
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={visibility.mandibular}
              onChange={(e) => {
                setVisibility((v) => ({ ...v, mandibular: e.target.checked }));
                setActivePreset(null);
              }}
            />{" "}
            Lower
          </label>
        </div>
      </div>

      <div className={styles.body} data-panel={showInfoPanel}>
        <div className={styles.viewport} style={{ height: viewportHeight }}>
          {webgl === false ? (
            <div className={styles.fallback}>WebGL is not available in this browser, so the 3D model cannot be shown.</div>
          ) : webgl === true ? (
            <DentalScene
              selectedId={selectedId}
              onSelect={select}
              onHoverChange={onHoverChange}
              labelMode={labelMode}
              showGingiva={showGingiva}
              separated={separated}
              visibility={visibility}
              cameraRequest={cameraRequest}
            />
          ) : null}
          <div className={styles.hint}>Drag to rotate · scroll / pinch to zoom · right-drag to pan</div>
        </div>
        {showInfoPanel && <ToothInfoPanel tooth={selectedTooth} onSelect={select} maxHeight={viewportHeight} />}
      </div>
    </section>
  );
}

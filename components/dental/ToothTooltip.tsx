"use client";

import { useEffect, useState } from "react";
import { Html } from "@react-three/drei";
import { toothTypeLabel } from "./dental-data";
import type { ToothData } from "./dental-types";
import styles from "./HumanDentition3D.module.css";

/**
 * Floating tooltip anchored to the hovered tooth's 3D position (drei <Html> re-projects it every
 * frame, so it follows camera rotation/zoom). It fades out smoothly and never captures the pointer.
 * Render it inside the arch group so it also follows the arch when the jaws are separated.
 */
export function ToothTooltip({ tooth }: { tooth: ToothData | null }) {
  const [shown, setShown] = useState<ToothData | null>(tooth);
  const [visible, setVisible] = useState(false);

  if (tooth && tooth !== shown) {
    setShown(tooth);
  }

  useEffect(() => {
    if (tooth) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    const timer = window.setTimeout(() => {
      setShown(null);
      setVisible(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [tooth]);

  if (!shown) return null;

  return (
    <Html
      position={shown.anchor}
      zIndexRange={[60, 0]}
      style={{ pointerEvents: "none" }}
      wrapperClass={styles.htmlWrapper}
    >
      <div className={styles.tooltip} data-visible={Boolean(tooth) && visible} role="tooltip">
        <div className={styles.tooltipTitle}>{shown.name}</div>
        <dl className={styles.tooltipGrid}>
          <dt>Universal</dt>
          <dd>#{shown.universalNumber}</dd>
          <dt>FDI</dt>
          <dd>{shown.fdiNumber}</dd>
          <dt>Type</dt>
          <dd>{toothTypeLabel(shown.toothType)}</dd>
          <dt>Arch</dt>
          <dd>{shown.arch === "maxillary" ? "Maxillary" : "Mandibular"}</dd>
        </dl>
      </div>
    </Html>
  );
}

"use client";

import { toothTypeLabel } from "./dental-data";
import type { ToothData } from "./dental-types";
import styles from "./HumanDentition3D.module.css";

export interface ToothInfoPanelProps {
  tooth: ToothData | null;
  onSelect: (id: string | null) => void;
  /** Keeps the sidebar the same height as the 3D viewport; it scrolls if content is taller. */
  maxHeight?: string;
}

/** Sidebar: only the essentials of the selected tooth. */
export function ToothInfoPanel({ tooth, onSelect, maxHeight }: ToothInfoPanelProps) {
  return (
    <aside className={styles.panel} style={{ maxHeight }} aria-live="polite">
      {tooth ? (
        <>
          <div className={styles.panelEyebrow}>Selected tooth</div>
          <h2 className={styles.panelTitle}>{tooth.name}</h2>

          <div className={styles.badges}>
            <span className={styles.badge}>
              <small>Universal</small>
              <strong>#{tooth.universalNumber}</strong>
            </span>
            <span className={styles.badge}>
              <small>FDI</small>
              <strong>{tooth.fdiNumber}</strong>
            </span>
          </div>

          <dl className={styles.infoGrid}>
            <dt>Type</dt>
            <dd>{toothTypeLabel(tooth.toothType)}</dd>
            <dt>Jaw</dt>
            <dd>{tooth.arch === "maxillary" ? "Upper" : "Lower"}</dd>
            <dt>Side</dt>
            <dd>{tooth.side === "right" ? "Right" : "Left"}</dd>
          </dl>

          <p className={styles.panelText}>{tooth.anatomicalDescription}</p>

          <button type="button" className={styles.clearButton} onClick={() => onSelect(null)}>
            Clear selection
          </button>
        </>
      ) : (
        <>
          <div className={styles.panelEyebrow}>Tooth details</div>
          <p className={styles.panelText}>Click any tooth on the 3D model to view its details.</p>
        </>
      )}
    </aside>
  );
}

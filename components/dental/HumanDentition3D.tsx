"use client";

import dynamic from "next/dynamic";
import type { HumanDentition3DProps } from "./dental-types";
import styles from "./HumanDentition3D.module.css";

export type { HumanDentition3DProps } from "./dental-types";

/** WebGL only exists in the browser: load the Three.js code client-side only (no SSR, no hydration mismatch). */
const HumanDentition3DClient = dynamic(() => import("./HumanDentition3DClient"), {
  ssr: false,
  loading: () => (
    <div className={styles.loading} role="status">
      Loading 3D dentition…
    </div>
  ),
});

export default function HumanDentition3D(props: HumanDentition3DProps) {
  return <HumanDentition3DClient {...props} />;
}

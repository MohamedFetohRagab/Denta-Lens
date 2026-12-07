# HumanDentition3D

Interactive, procedurally modelled 3D human permanent dentition (all 32 teeth) for Next.js App Router.

## Install

```bash
npm i three @react-three/fiber @react-three/drei
npm i -D @types/three
```

Match versions to your React: React 18 → `@react-three/fiber@8` + `@react-three/drei@9`; React 19 → fiber 9 + drei 10.
`mergeGeometries` needs three ≥ r151 (`@types/three` of the same era). Check what your project already has
before installing; nothing outside `components/dental/` is touched. CSS Modules are built into Next.js.

## Use

```tsx
import HumanDentition3D from "@/components/dental/HumanDentition3D";

export default function DentalPage() {
  return (
    <main>
      <HumanDentition3D />
    </main>
  );
}
```

`HumanDentition3D` is a client component that loads the Three.js code with `next/dynamic({ ssr: false })`,
so there is no SSR/hydration issue. Optional props: `className`, `viewportHeight`, `initialLabelMode`
(`"off" | "universal" | "fdi"`), `initialShowGingiva`, `initialSelectedId` (e.g. `"maxillary-right-central-incisor"`),
`showInfoPanel`, `onSelectionChange`, `onHoverChange`.

## Viewing convention

Left/right are the **patient's anatomical sides**. World axes: +Y superior, +Z anterior (patient faces the default
camera), **+X = patient's left**. In the front view the patient's right is therefore on the viewer's left.
1 world unit = 1 mm. The info panel repeats this note.

## Numbering

Universal: upper right 3rd molar #1 → upper left 3rd molar #16, lower left 3rd molar #17 → lower right 3rd molar #32.
FDI: quadrants 1 (upper right), 2 (upper left), 3 (lower left), 4 (lower right) + position 1-8. Palmer-style codes
(`UR1`, `LL8` …) are also in the metadata. Verified programmatically: 32 unique ids, Universal 1-32, 32 unique FDI codes.

## Structure

| File | Role |
|---|---|
| `dental-types.ts`, `dental-data.ts`, `arch-layout.ts` | Typed metadata for 32 teeth, dimensions, arch curve; teeth are placed by arc length from their real widths |
| `geometry/shared.ts` | Loft/cusp/root toolkit (superelliptical sections + occlusal height-field) |
| `geometry/create{Incisor,Canine,Premolar,Molar}Geometry.ts` | Class-specific morphology |
| `Tooth.tsx`, `DentalArch.tsx`, `Gingiva.tsx` | Per-tooth mesh/material, arch groups, optional gum band |
| `ToothTooltip.tsx`, `ToothInfoPanel.tsx` | Hover tooltip (drei `Html`, follows the 3D point), selection panel + tooth chart |
| `CameraControls.tsx` | OrbitControls, animated presets, preset buttons |
| `DentalScene.tsx`, `HumanDentition3DClient.tsx`, `HumanDentition3D.tsx` | Canvas/lights, state/layout, SSR-safe entry |

## Interaction notes

- Hovering a tooth makes it pop out of its socket by ~1.8 mm with a blue glow; the selected tooth stays 0.9 mm out with a green glow. Picking uses a static invisible twin of each tooth, so the moving tooth never causes hover flicker.
- The sidebar shows only the essentials (name, Universal/FDI, type, jaw, side, one-line description) next to the 3D view; below ~900 px it stacks under it.
- Hover and selection are independent. Click again, click empty space, or "Clear selection" to deselect.
- Camera presets animate smoothly and are cancelled by any user gesture. "Top / Occlusal" hides the upper arch and
  "Bottom" hides the lower arch so the occlusal surfaces are actually visible; every other preset shows both.
  Upper/Lower checkboxes and "Separate jaws" are manual overrides.
- Geometries and materials are disposed on unmount; R3F releases the WebGL context when the canvas unmounts.

## Honest limits

- The teeth are **procedural, anatomically informed approximations** built from textbook average dimensions, cusp
  patterns and root counts. They are not scan-derived and not suitable for clinical measurement. Details such as
  Carabelli cusps, developmental grooves, pits and individual variation are not modelled; third molars use deterministic
  pseudo-random irregularity. For scan-grade fidelity, swap `createToothGeometry` for GLB models (same ids/metadata).
- I type-checked everything (`tsc --strict`) and ran numeric checks on the data and meshes (numbering, no NaNs, tooth
  sizes, orientation, distal direction on both sides). I could not open it in a browser here, so the visual result
  (cusp interdigitation, spacing, lighting) is **untested by eye**: please review it and expect some tuning of
  `arch-layout.ts` / `TILT` / `OVERBITE` in `dental-data.ts`.

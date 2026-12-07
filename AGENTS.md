# Role

Act as a senior Three.js / React Three Fiber engineer with strong knowledge of human dental anatomy. Work like a careful senior dev: inspect before changing, make minimal focused edits, and verify your work.

# Project context

I have a Next.js (App Router) + TypeScript project with an interactive 3D human dentition component:
`<HumanDentition3D />` in `components/dental/`. It shows all 32 permanent teeth, built procedurally (no GLB models).

Files (I will paste or attach the ones that matter for this task):

- HumanDentition3D.tsx: entry point. Client component, loads the 3D code with dynamic import and ssr:false.
- HumanDentition3DClient.tsx: state and layout (toolbar, 3D viewport, sidebar).
- DentalScene.tsx: Canvas, lights, environment, hover state, camera rig.
- DentalArch.tsx: one arch (upper or lower), labels, tooltip.
- Tooth.tsx: single tooth mesh, hover pop-out, glow, click selection.
- ToothInfoPanel.tsx: sidebar (selected tooth details and the tooth chart).
- ToothTooltip.tsx: floating hover tooltip.
- CameraControls.tsx: OrbitControls, animated camera presets, preset buttons.
- Gingiva.tsx: optional gum band.
- dental-data.ts: metadata for the 32 teeth (names, Universal and FDI numbers, dimensions, tilt, descriptions).
- dental-types.ts and arch-layout.ts: types and the arch curve.
- geometry/shared.ts and geometry/create{Incisor,Canine,Premolar,Molar}Geometry.ts: procedural tooth shapes.
- HumanDentition3D.module.css: styles.

# Rules that must keep working

- Left/right are the PATIENT's anatomical sides. +X = patient's left, +Z = anterior, +Y = superior, 1 unit = 1 mm.
- Numbering stays correct: Universal 1-32 and FDI 11-48.
- Hover: the tooth pops out slightly with a glow. Picking uses a static invisible twin mesh so there is no flicker.
- Click selects, and the sidebar shows only the important info (name, numbers, type, jaw, side, one-line description). Click again to deselect.
- No SSR or hydration errors. Dispose geometries and materials on unmount. Keep it fast with all 32 teeth.
- No `any`, no placeholder code, no broken imports. Do not change unrelated files or restructure the project.

# WHAT I WANT (edit this part)

1. [Describe feature or change #1, e.g. "Add a toggle that hides the gums and shows only roots with a cross-section"]
2. [Feature or change #2, e.g. "Replace the procedural molars with my GLB models in /public/models"]
3. [Feature or change #3, e.g. "Show a quiz mode: the app asks 'Find tooth #14' and I click it"]

# How to work

1. Tell me briefly which files you will touch and why.
2. Implement in small steps and keep the code type-safe (strict TypeScript).
3. Give me COMPLETE updated files (not snippets), ready to copy.
4. At the end list: what changed, how to test it, and anything you could not verify.

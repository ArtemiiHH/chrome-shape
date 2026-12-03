# Liquid Chrome

A real-time WebGL 2 sculpture built with React, Three.js and React Three Fiber. The surface, motion and reflection studio are procedural. The files in `reference/` are artistic references and are excluded from the runtime.

## Run locally

Tested with Node.js 22.23 and npm 12.2.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Press **H** to show or hide Leva, or load `/?controls` to start with the controls visible. Press H outside a text field. The production build excludes the control panel.

```sh
npm run build
npm run preview
```

Deploy the generated `dist/` directory on a static host.

## Use in a React page

Import the scene and give its parent a definite height. Scene CSS is included by the component. The demo's global stylesheet is optional.

```jsx
import { ChromeScene } from './components/ChromeScene'

export function Sculpture() {
  return (
    <section style={{ height: 'min(80svh, 720px)' }}>
      <ChromeScene transparent size={1} roughness={0.12}
        deformation={0.35} morphSpeed={0.2} rotationSpeed={0.1}
        breathingIntensity={0.04} interactive />
    </section>
  )
}
```

The wrapper uses the container's shorter dimension to frame its built-in orb. Its transparent mode reveals the parent background. It also accepts R3F elements as children in place of its built-in orb. For custom children, match the wrapper's `size` to the intended sculpture radius for camera fitting.

To add the sculpture to an existing R3F canvas, import the orb and studio directly. The orb samples the host scene's environment map, so an existing reflection environment can also supply the lighting.

```jsx
import { ChromeOrb } from './components/ChromeOrb'
import { StudioEnvironment } from './components/StudioEnvironment'

// Inside an existing <Canvas> with a camera facing the origin
export function Subject() {
  return <>
    <StudioEnvironment />
    <ChromeOrb size={1} deformation={0.35} roughness={0.12}
      morphSpeed={0.2} rotationSpeed={0.1}
      breathingIntensity={0.04} interactive />
  </>
}
```

The scene renders the moving chrome as a fine monochrome ASCII layer with the chrome visible underneath using the `@componentry/ascii-effect` shadcn registry component, adapted to sample the live WebGL canvas. Its glyphs sample the rendered reflections up to 24 times per second. Toggle **ASCII overlay** in the Scene controls or pass `ascii={false}` to `ChromeScene` for plain chrome.

## Configuration

The scene and orb defaults live in `src/config/orbConfig.js`. Pass overrides as props. The scene forwards settings to its built-in orb.

| Settings | Props | Effect |
| --- | --- | --- |
| Geometry | `size`, `deformation`, `primaryFrequency`, `secondaryAmplitude`, `secondaryFrequency`, `warp`, `folds`, `resolution` | Radius, height and scale of the lobes, twist, groove depth and longitudinal segment count |
| Material | `color`, `roughness`, `metalness`, `environmentIntensity`, `clearcoat`, `clearcoatRoughness` | Physical surface and reflection response |
| Motion | `morphSpeed`, `rotationSpeed`, `breathingSpeed`, `breathingIntensity`, `floatAmplitude` | Field evolution, rotation in radians per second, breathing in cycles per second, fractional radial change and vertical travel |
| Input | `interactive`, `pointerStrength`, `rippleStrength` | Damped tilt for fine pointers and surface ripples on hover or touch |
| Scene | `cameraDistance`, `fov`, `exposure`, `background`, `transparent`, `maxDpr` | Framing, tone mapping, canvas background and pixel density |

## Rendering

A high-resolution sphere samples a twisted three-dimensional simplex field, a three-lobed harmonic and an asymmetric groove. Bounded radial displacement preserves a continuous central mass. The vertex shader reconstructs normals from tangent-space finite differences before the physical shader evaluates reflections.

A separate emissive dome defines rectangular studio panels, feathered edges, graded light and dark gaps. A PMREM capture runs once per mounted studio, providing filtered radiance for different surface roughnesses. The environment and GPU resources are released on unmount.

The default mesh has 192 × 128 segments. Touch-oriented and low-core-count devices start at 128 longitudinal segments. Device pixel ratio is capped at 1.75. The wrapper suspends its render loop outside the viewport or in hidden tabs. Reduced-motion mode renders a stationary sculpture on demand. In a custom canvas, the host owns visibility and frame scheduling.

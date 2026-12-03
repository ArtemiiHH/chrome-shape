
# Project — Procedural Liquid Chrome Asset

## Objective

Create a premium, animated, real-time 3D chrome sculpture
rendered entirely through code in the browser.

The object should resemble an irregular ball of liquid mercury
with asymmetrical lobes, deep organic folds, smooth curvature,
and highly reflective metallic surfaces.

It should feel alive, continuously pulsing, breathing,
morphing, twisting, and slowly rotating.

The final result should look like a high-end Blender or
Cinema 4D asset suitable for an Awwwards-level website.

## Project Initialization

The repository is completely uninitialized and contains
only AGENTS.md and the /reference folder.

You are responsible for the entire project setup.

- Check Node.js and npm availability.
- Initialize React + Vite in the current repository.
- Do not create a nested project directory.
- Preserve existing references, instructions, and Git files.
- If Vite refuses to initialize a non-empty directory,
  manually scaffold the project.
- Create all necessary configuration and source files.
- Automatically install all required npm dependencies.
- Select mutually compatible package versions.
- Execute installation commands yourself.
- Install additional libraries if technically necessary.

Do not require the user to manually install packages.

## Technology Stack

- React
- Vite
- Three.js
- @react-three/fiber
- @react-three/drei
- GLSL shaders
- Procedural simplex noise
- Leva
- CSS

Use additional libraries only when justified.

## Reference Images

Inspect all images inside /reference before implementation.

Use them as the primary artistic direction for:
- Silhouette and proportions
- Organic deformation
- Surface curvature
- Metallic reflections
- Lighting contrast
- Sculptural complexity

Never render the reference images inside the application.
They are strictly for visual guidance.

## File Structure

Create the following structure:

chrome-asset/
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── vite.config.js
├── index.html
├── .gitignore
├── reference/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── components/
    │   ├── ChromeScene.jsx
    │   ├── ChromeOrb.jsx
    │   ├── StudioEnvironment.jsx
    │   └── ControlPanel.jsx
    ├── shaders/
    │   ├── deformation.glsl.js
    │   └── noise.glsl.js
    ├── materials/
    │   └── chromeMaterial.js
    ├── config/
    │   └── orbConfig.js
    └── styles/
        ├── global.css
        └── scene.css

Extend this structure if necessary.

## Visual Direction

The object should feel:
- Futuristic
- Organic
- Sculptural
- Experimental
- Premium
- Fluid
- Unpredictable
- Highly reflective

Imagine a living mass of molten chrome with approximately
5-8 prominent, uneven, inflated lobes.

Create deep concave folds between the lobes.
Maintain a coherent central mass throughout the animation.

Avoid:
- Perfectly spherical shapes
- Symmetrical deformation
- Spikes or crystalline geometry
- Plastic-looking materials
- Excessive surface noise
- Rainbow reflections
- Generic AI gradients
- Excessive glow or bloom
- Cartoon-like motion

## Geometry and GLSL Deformation

Start with a high-resolution sphere geometry.
Recommended initial resolution: 192 x 128 segments.

Implement GPU-based vertex displacement using GLSL.

Combine:
- Low-frequency noise for large organic lobes
- Medium-frequency noise for sculptural folds
- Domain warping for asymmetry
- Time-dependent 3D noise
- Nonlinear radial displacement
- Independent axis deformation
- Global breathing

Sample noise using normalized 3D positions rather than UVs
to avoid visible seams.

Use layered noise and smooth nonlinear transformations
to create inflated bulges and deep concave valleys.

The geometry must genuinely change over time.
Do not simulate morphing through scaling alone.

Reconstruct surface normals after vertex displacement
using finite differences or an equivalent GPU technique.

Accurate deformed normals are essential for convincing
metallic reflections.

Avoid abrupt topology changes and surface intersections.

## Chrome Material

Use MeshPhysicalMaterial or MeshStandardMaterial with
custom shader injection.

Preserve physically based rendering.

Initial material parameters:
- Color: neutral silver
- Metalness: 1.0
- Roughness: 0.12
- Environment intensity: 1.5
- Clearcoat: 0.2
- Clearcoat roughness: 0.08

The material must produce:
- Bright silver highlights
- Deep black reflections
- High-contrast reflective bands
- Smooth specular transitions
- Convincing metallic depth
- Reflections that follow surface deformation

Treat the initial values as adjustable starting points.

Do not fake metallic reflections using CSS gradients.

## Procedural Reflection Environment

Create a virtual photography studio entirely through code.

Use Drei Lightformers, emissive geometry, environment
capture, and PMREM filtering where appropriate.

Include:
- One large overhead rectangular softbox
- Two vertical strip lights
- One broad side reflection panel
- One narrow rim reflection panel
- Large dark regions between reflection panels

The environment must appear in the chrome reflections
but remain invisible to the main camera.

Generate and cache the environment map.
Do not regenerate it every frame.

Prioritize reflection quality and contrast.

Do not use external HDRI files or textures.

## Animation

Combine multiple independent animation systems.

### Global Breathing

- Smooth expansion and contraction
- Approximately 3-6% scale variation
- Approximately 5-second breathing cycle
- Soft sinusoidal transitions

### Organic Morphing

- Continuously animate the underlying noise field.
- Individual lobes expand, contract, and shift.
- Folds gradually deepen and disappear.
- Surface curvature changes continuously.
- Maintain smooth transitions.

### Rotation

- Slow continuous rotation around the Y axis.
- Subtle rotation around X and Z.
- Approximately 30-45 seconds per primary revolution.

### Floating

- Very subtle vertical movement.
- Approximately 7-second floating cycle.
- Avoid exaggerated bouncing.

### Pointer Interaction

- Subtle rotational response to cursor movement.
- Smooth interpolation and weighted movement.
- Preserve autonomous animation.
- Simplify or disable interaction on touch devices.

Use different motion frequencies to prevent obvious
repetition or synchronized movement.

Use elapsed time and delta time.
Do not make animation dependent on frame rate.

## Scene and Composition

Create a minimal, isolated, full-screen composition.

- Background: #050505
- Object centered horizontally and vertically
- Generous negative space
- No visible ground plane
- No visible lighting equipment
- No navigation or decorative text
- No unnecessary interface elements
- Narrow perspective camera FOV
- Appropriate tone mapping and color management

The entire object must remain inside the viewport
throughout all stages of deformation.

Support transparent backgrounds for future website use.

Use CSS for responsive layout and canvas positioning.

## Development Control Panel

Install and implement Leva.

Expose live adjustable parameters:

Geometry:
- Base radius
- Primary deformation amplitude
- Primary deformation frequency
- Secondary deformation amplitude
- Secondary deformation frequency
- Domain warp strength
- Fold intensity
- Geometry resolution

Material:
- Roughness
- Metalness
- Environment intensity
- Clearcoat
- Exposure

Animation:
- Morphing speed
- Breathing speed
- Breathing intensity
- Rotation speed
- Floating amplitude

Scene:
- Camera distance
- Background color
- Pointer interaction strength

Store all default values inside orbConfig.js.

Provide a way to hide the entire control panel.
Production usage must not display development controls.

## Component Reusability

Create a reusable ChromeOrb component.

Example usage:

<ChromeOrb
  size={1}
  deformation={0.35}
  roughness={0.12}
  morphSpeed={0.2}
  rotationSpeed={0.1}
  breathingIntensity={0.04}
  interactive={true}
/>

Create a ChromeScene wrapper responsible for:
- Canvas
- Camera
- Environment
- Renderer configuration
- Responsive sizing
- Transparent background support

Separate geometry, shaders, materials, animation,
environment, configuration, and presentation logic.

The asset must be easy to integrate into another
React website without unnecessary dependencies.

## Performance

Target 60 FPS on capable desktop hardware.

- Perform vertex deformation on the GPU.
- Avoid rebuilding geometry every frame.
- Update shader uniforms through useFrame.
- Avoid unnecessary React re-renders.
- Memoize geometry and materials.
- Cap device pixel ratio.
- Cache procedural environment maps.
- Adapt geometry resolution to weaker devices.
- Pause animation when off-screen.
- Dispose of unused GPU resources.
- Respect prefers-reduced-motion.
- Avoid expensive, unnecessary post-processing.

## Testing and Visual Iteration

After implementation:

1. Verify all dependencies are installed.
2. Start the Vite development server.
3. Check compilation and GLSL shader errors.
4. Check browser console errors.
5. Inspect the rendered result if browser tools are available.
6. Compare the result against the visual references.
7. Refine geometry, lighting, reflections, and animation.
8. Verify responsive behavior.
9. Run npm run build.
10. Resolve all build errors.

Perform multiple visual refinement passes when possible.

Do not stop at the first technically functional result.
Do not claim visual verification if it was unavailable.

## Deliverables

- Fully initialized and working Vite application
- All dependencies installed
- Reusable ChromeOrb and ChromeScene components
- Procedural GLSL deformation shaders
- Procedural studio reflection environment
- Configurable chrome material
- Development control panel
- Responsive CSS
- Successful production build
- README with setup, configuration, and integration guide

## Non-Negotiable Constraints

Everything visible must be generated through code.

Do not use or download external:
- 3D models
- Textures
- HDRI files
- Images
- Videos
- GIFs
- Pre-rendered animations

Reference images are for artistic guidance only.

Automatically install all required packages.
Create all necessary files.
Work directly inside the current repository.

Make reasonable technical decisions independently.

Prioritize artistic quality, chrome realism, organic
complexity, and smooth animation over implementation
simplicity.

import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Mesh, Scene, ShaderMaterial, WebGLRenderTarget } from 'three'
import { deformationGLSL } from '../shaders/deformation.glsl'

// Render one pixel through the pointer. The encoded sphere direction identifies
// the visible fold even when it extends beyond the original sphere.
export function useSurfaceRipples(mesh, uniforms, enabled) {
  const { gl, camera } = useThree()
  const picker = useMemo(() => {
    const target = new WebGLRenderTarget(1, 1)
    const shader = new ShaderMaterial({
      uniforms,
      vertexShader: deformationGLSL + `
        varying vec3 anchor;
        void main() {
          anchor = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(sculpt(anchor),1.0);
        }`,
      fragmentShader: `varying vec3 anchor;
        void main() { gl_FragColor = vec4(normalize(anchor)*0.5+0.5,1.0); }`,
    })
    const surface = new Mesh(undefined, shader)
    surface.geometry.dispose()
    surface.matrixAutoUpdate = false
    surface.frustumCulled = false
    const scene = new Scene()
    scene.add(surface)
    return { target, surface, scene, camera: camera.clone(), pixel: new Uint8Array(4),
      pointer: null, tap: null, next: 0, slot: 0 }
  }, [uniforms, camera])

  useEffect(() => () => {
    picker.target.dispose()
    picker.surface.material.dispose()
  }, [picker])

  useEffect(() => {
    if (!enabled) return
    const canvas = gl.domElement
    function move(e) { picker.pointer = [e.clientX, e.clientY] }
    function down(e) { move(e); picker.tap = picker.pointer }
    function leave() { picker.pointer = null; picker.next = 0 }
    function up(e) { if (e.pointerType !== 'mouse') leave() }
    const events = { pointermove: move, pointerenter: move, pointerdown: down,
      pointerleave: leave, pointercancel: leave, pointerup: up }
    for (const [type, fn] of Object.entries(events)) canvas.addEventListener(type, fn)
    return () => {
      for (const [type, fn] of Object.entries(events)) canvas.removeEventListener(type, fn)
      leave()
      picker.tap = null
      uniforms.uRipples.value.forEach(wave => { wave.w = -10 })
    }
  }, [gl, picker, enabled, uniforms])

  return function sample(time) {
    const point = picker.tap ?? picker.pointer
    if (!enabled || !point || (!picker.tap && time < picker.next)) return
    picker.tap = null
    const rect = gl.domElement.getBoundingClientRect()
    const cam = picker.camera
    camera.updateWorldMatrix(true, false)
    cam.matrixAutoUpdate = false
    cam.matrix.copy(camera.matrixWorld)
    cam.projectionMatrix.copy(camera.projectionMatrix)
    // Crop the existing projection around a single CSS pixel.
    const m = cam.projectionMatrix.elements
    const x = 2*(point[0]-rect.left)/rect.width-1
    const y = 1-2*(point[1]-rect.top)/rect.height
    for (let col = 0; col < 16; col += 4) {
      m[col] = rect.width*(m[col]-x*m[col+3])
      m[col+1] = rect.height*(m[col+1]-y*m[col+3])
    }
    mesh.current.updateWorldMatrix(true, false)
    picker.surface.geometry = mesh.current.geometry
    picker.surface.matrix.copy(mesh.current.matrixWorld)
    const previous = gl.getRenderTarget()
    const alpha = gl.getClearAlpha()
    gl.setRenderTarget(picker.target)
    gl.setClearAlpha(0)
    gl.clear()
    gl.render(picker.scene, cam)
    gl.readRenderTargetPixels(picker.target, 0, 0, 1, 1, picker.pixel)
    gl.setClearAlpha(alpha)
    gl.setRenderTarget(previous)
    const [r,g,b,a] = picker.pixel
    picker.next = time + (a ? 0.62 : 0.15)
    if (!a) return
    const waves = uniforms.uRipples.value
    waves[picker.slot].set(r/127.5-1,g/127.5-1,b/127.5-1,time)
    picker.slot = (picker.slot+1) % waves.length
  }
}

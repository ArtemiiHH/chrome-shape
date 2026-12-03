import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AsciiEffect } from 'three/addons/effects/AsciiEffect.js'

export function AsciiOverlay() {
  const { gl, size, invalidate } = useThree()
  // Keep the text grid bounded on large displays. Transparent pixels map to space.
  const density = Math.min(0.16, 240 / Math.max(1, size.width))
  const effect = useMemo(() => new AsciiEffect(gl, ' .:+=x%#@', { resolution: density }), [gl, density])
  const nextUpdate = useRef(0)

  useLayoutEffect(() => {
    const layer = effect.domElement
    layer.className = 'chrome-ascii'
    layer.setAttribute('aria-hidden', 'true')
    gl.domElement.parentElement.appendChild(layer)
    return () => layer.remove()
  }, [gl, effect])

  useLayoutEffect(() => {
    effect.setSize(size.width, size.height)
    // Match the sampling grid to the actual advance of the browser's monospace font.
    const columns = Math.max(1, Math.floor(size.width * density))
    const table = effect.domElement.firstElementChild
    table.style.letterSpacing = `calc(${size.width / columns}px - 1ch)`
    nextUpdate.current = 0
    invalidate()
  }, [effect, size.width, size.height, density, invalidate])

  useFrame(({ scene, camera, frameloop }) => {
    const now = performance.now()
    if (frameloop === 'demand' || now >= nextUpdate.current) {
      effect.render(scene, camera)
      nextUpdate.current = now + 1000 / 24
    } else {
      gl.render(scene, camera)
    }
  }, 1)
  return null
}

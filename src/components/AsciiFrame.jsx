import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

// Sample before the browser discards the WebGL drawing buffer.
export function AsciiFrame({ liveFrame }) {
  const nextUpdate = useRef(0)
  useFrame(({ gl, scene, camera, frameloop }) => {
    gl.render(scene, camera)
    const now = performance.now()
    if (frameloop === 'demand' || now >= nextUpdate.current) {
      liveFrame.current?.(gl.domElement, now)
      nextUpdate.current = now + 1000 / 18
    }
  }, 1)
  return null
}

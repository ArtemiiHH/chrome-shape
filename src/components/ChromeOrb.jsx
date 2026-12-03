import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { chromeMaterial } from '../materials/chromeMaterial'
import { deviceResolution, orbConfig } from '../config/orbConfig'
import { useMediaQuery } from './useMediaQuery'

import { useSurfaceRipples } from './useSurfaceRipples'

export function ChromeOrb(props) {
  const p = { ...orbConfig, resolution: deviceResolution(), ...props }
  const mesh = useRef()
  const motion = useRef({ elapsed: 0, phase: 0, spin: 0, breath: 0, x: 0, y: 0 })
  const material = useMemo(chromeMaterial, [])
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const pointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const samplePointer = useSurfaceRipples(mesh, material.userData.deformation,
    p.interactive && !reduced && p.rippleStrength > 0)
  useEffect(() => () => material.dispose(), [material])
  useFrame((state, delta) => {
    const m = motion.current
    const dt = reduced ? 0 : Math.min(delta, 0.1)
    m.elapsed += dt
    m.phase += dt * p.morphSpeed
    m.spin += dt * p.rotationSpeed
    m.breath += dt * p.breathingSpeed * Math.PI * 2
    const strength = p.interactive && pointer && !reduced ? p.pointerStrength : 0
    m.x = MathUtils.damp(m.x, -state.pointer.y * strength, 3, dt)
    m.y = MathUtils.damp(m.y, state.pointer.x * strength, 3, dt)
    const orb = mesh.current
    orb.rotation.set(0.18 + 0.11*Math.sin(m.elapsed*0.16) + m.x,
      0.78 + m.spin + m.y, -0.39 + 0.09*Math.sin(m.elapsed*0.22))
    orb.position.y = p.floatAmplitude*Math.sin(m.elapsed*2*Math.PI/7.1)
    orb.scale.setScalar(p.size*(1+p.breathingIntensity*Math.sin(m.breath)))
    const u = material.userData.deformation
    u.uElapsed.value = m.elapsed
    u.uRippleStrength.value = p.rippleStrength
    u.uTime.value = m.phase
    u.uAmplitude.value = p.deformation
    u.uFrequency.value = p.primaryFrequency
    u.uSecondary.value = p.secondaryAmplitude
    u.uDetail.value = p.secondaryFrequency
    u.uWarp.value = p.warp
    u.uFold.value = p.folds
    samplePointer(m.elapsed)
    if (material.envMap !== state.scene.environment) {
      material.envMap = state.scene.environment
      material.needsUpdate = true
    }
  })
  return <mesh ref={mesh} frustumCulled={false}>
    <sphereGeometry args={[1, p.resolution, Math.round(p.resolution*2/3)]} />
    <primitive attach="material" object={material} color={p.color} metalness={p.metalness}
      roughness={p.roughness} clearcoat={p.clearcoat} clearcoatRoughness={p.clearcoatRoughness}
      envMapIntensity={p.environmentIntensity} />
  </mesh>
}

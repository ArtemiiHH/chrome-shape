import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { chromeMaterial } from '../materials/chromeMaterial'
import { deviceResolution, orbConfig } from '../config/orbConfig'
import { useMediaQuery } from './useMediaQuery'

export function ChromeOrb(props) {
  const p = { ...orbConfig, resolution: deviceResolution(), ...props }
  const mesh = useRef()
  const motion = useRef({ elapsed: 0, phase: 0, spin: 0, breath: 0 })
  const material = useMemo(chromeMaterial, [])
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  useEffect(() => () => material.dispose(), [material])
  useFrame((state, delta) => {
    const m = motion.current
    const dt = reduced ? 0 : Math.min(delta, 0.1)
    m.elapsed += dt
    m.phase += dt * p.morphSpeed
    m.spin += dt * p.rotationSpeed
    m.breath += dt * p.breathingSpeed * Math.PI * 2
    const orb = mesh.current
    orb.rotation.set(0.18 + 0.11*Math.sin(m.elapsed*0.16),
      0.78 + m.spin, -0.39 + 0.09*Math.sin(m.elapsed*0.22))
    orb.position.y = 0.42 + p.floatAmplitude*Math.sin(m.elapsed*2*Math.PI/7.1)
    orb.scale.setScalar(p.size*(1+p.breathingIntensity*Math.sin(m.breath)))
    const u = material.userData.deformation
    u.uTime.value = m.phase
    u.uAmplitude.value = p.deformation
    u.uFrequency.value = p.primaryFrequency
    u.uSecondary.value = p.secondaryAmplitude
    u.uDetail.value = p.secondaryFrequency
    u.uWarp.value = p.warp
    u.uFold.value = p.folds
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

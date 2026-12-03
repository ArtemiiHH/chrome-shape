import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei/core/PerspectiveCamera.js'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { AsciiOverlay } from './AsciiOverlay'
import { ChromeOrb } from './ChromeOrb'
import { StudioEnvironment } from './StudioEnvironment'
import { orbConfig } from '../config/orbConfig'
import { useMediaQuery } from './useMediaQuery'
import '../styles/scene.css'

function View({ config: c }) {
  const { size, gl, invalidate } = useThree()
  const aspect = size.width / size.height
  const halfAngle = c.fov * Math.PI / 360
  const fitAngle = Math.atan(Math.tan(halfAngle) * Math.min(aspect, 1))
  const distance = Math.max(c.cameraDistance * Math.sin(halfAngle),
    1.84*c.size*(1+c.breathingIntensity)+Math.abs(c.floatAmplitude)) / Math.sin(fitAngle)
  useLayoutEffect(() => {
    gl.toneMappingExposure = c.exposure
    invalidate()
  }, [gl, c.exposure, invalidate])
  return <PerspectiveCamera makeDefault position={[0,0,distance]} fov={c.fov} near={0.05} far={250} />
}

export function ChromeScene({ children, className = '', ...props }) {
  const c = { ...orbConfig, ...props }
  const host = useRef(null)
  const [active, setActive] = useState(true)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  useEffect(() => {
    let intersects = true
    const update = () => setActive(intersects && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => { intersects = entry.isIntersecting; update() })
    observer.observe(host.current)
    document.addEventListener('visibilitychange', update)
    update()
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])
  return <div ref={host} className={'chrome-scene ' + className}
    style={{ backgroundColor: c.transparent ? 'transparent' : c.background }}
    role="img" aria-label="Liquid chrome sculpture with flowing reflective folds">
    <Canvas frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
      dpr={[1,c.maxDpr]} gl={{ alpha: true, antialias: true, toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace }} fallback={<span>WebGL 2 is required to display the sculpture.</span>}>
      <View config={c} />
      <StudioEnvironment />
      {children ?? <ChromeOrb {...props} />}
      {c.ascii && <AsciiOverlay />}
    </Canvas>
  </div>
}

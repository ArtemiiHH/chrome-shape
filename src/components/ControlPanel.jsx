import { useEffect } from 'react'
import { Leva, folder, useControls } from 'leva'
import { ChromeScene } from './ChromeScene'
import { deviceResolution, orbConfig as d } from '../config/orbConfig'

const range = (key, label, min, max, step) => ({ value: d[key], label, min, max, step })
const schema = () => ({
  Geometry: folder({
    size: range('size','Base radius',0.5,1.5,0.01),
    deformation: range('deformation','Primary amplitude',0,0.75,0.01),
    primaryFrequency: range('primaryFrequency','Primary frequency',0.4,2,0.01),
    secondaryAmplitude: range('secondaryAmplitude','Secondary amplitude',0,0.22,0.001),
    secondaryFrequency: range('secondaryFrequency','Secondary frequency',1,3.8,0.01),
    warp: range('warp','Domain warp',0,1.2,0.01),
    folds: range('folds','Fold intensity',0,0.8,0.01),
    resolution: { value: deviceResolution(), options: [96,128,192,256], label: 'Resolution' },
  },{collapsed:true}),
  Material: folder({
    roughness: range('roughness','Roughness',0.02,0.6,0.01),
    metalness: range('metalness','Metalness',0,1,0.01),
    environmentIntensity: range('environmentIntensity','Environment intensity',0,4,0.05),
    clearcoat: range('clearcoat','Clearcoat',0,1,0.01),
    exposure: range('exposure','Exposure',0.4,2,0.01),
  },{collapsed:true}),
  Animation: folder({
    morphSpeed: range('morphSpeed','Morph speed',0,1.2,0.01),
    breathingSpeed: range('breathingSpeed','Breath cycles / sec',0,0.5,0.01),
    breathingIntensity: range('breathingIntensity','Breath intensity',0,0.1,0.001),
    rotationSpeed: range('rotationSpeed','Rotation (rad/s)',-0.4,0.4,0.01),
    floatAmplitude: range('floatAmplitude','Float amplitude',0,0.12,0.001),
  },{collapsed:true}),
  Scene: folder({
    ascii: { value: d.ascii, label: 'ASCII overlay' },
    cameraDistance: range('cameraDistance','Camera distance',6,16,0.1),
    background: { value:d.background, label:'Background' },
    rippleStrength: range('rippleStrength','Ripple height',0,0.1,0.001),
    pointerStrength: range('pointerStrength','Pointer strength',0,0.3,0.01),
  },{collapsed:true}),
})

export default function ControlPanel({ visible, onToggle }) {
  const [values] = useControls(schema)
  useEffect(() => {
    const keydown = event => {
      if (event.code === 'KeyH' && !event.repeat && !event.ctrlKey && !event.metaKey &&
        !/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) onToggle()
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [onToggle])
  return <><ChromeScene frameByHeight {...values} /><Leva hidden={!visible} titleBar={{ title:'Chrome studio' }} /></>
}

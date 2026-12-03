export const orbConfig = {
  size: 1, deformation: 0.42, primaryFrequency: 1.14,
  secondaryAmplitude: 0.082, secondaryFrequency: 2.12,
  warp: 0.55, folds: 0.42, resolution: 192,
  color: '#f1f3f5', roughness: 0.12, metalness: 1,
  environmentIntensity: 1.5, clearcoat: 0.2, clearcoatRoughness: 0.08,
  exposure: 1, morphSpeed: 0.85, breathingSpeed: 0.2,
  breathingIntensity: 0.04, rotationSpeed: 0.16, floatAmplitude: 0.028,
  cameraDistance: 8.5, fov: 28, background: '#050505', transparent: false, ascii: true,
  rippleStrength: 0.055, pointerStrength: 0.13, interactive: true, maxDpr: 1.75,
}

export function deviceResolution() {
  const compact = window.matchMedia('(pointer: coarse)').matches
  return compact || navigator.hardwareConcurrency <= 4 ? 128 : orbConfig.resolution
}

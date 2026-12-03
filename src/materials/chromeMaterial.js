import { MeshPhysicalMaterial, Vector4 } from 'three'
import { deformationGLSL } from '../shaders/deformation.glsl'

export function chromeMaterial() {
  const material = new MeshPhysicalMaterial()
  const uniforms = Object.fromEntries(
    ['uTime','uElapsed','uRippleStrength','uAmplitude','uFrequency','uSecondary','uDetail','uWarp','uFold']
      .map(name => [name, { value: 0 }])
  )
  uniforms.uRipples = { value: Array.from({ length: 4 }, () => new Vector4(0,0,1,-10)) }
  material.userData.deformation = uniforms
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = deformationGLSL + shader.vertexShader
    shader.vertexShader = shader.vertexShader
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        vec3 n = normalize(position);
        vec3 axis = abs(n.y) < 0.9 ? vec3(0,1,0) : vec3(1,0,0);
        vec3 a = normalize(cross(axis,n)), b = cross(n,a);
        float e = 0.0015;
        vec3 surface = sculpt(n);
        vec3 objectNormal = normalize(cross(
          sculpt(normalize(n+e*a))-surface,
          sculpt(normalize(n+e*b))-surface));
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed = surface;')
  }
  material.customProgramCacheKey = () => 'liquid-chrome-v1'
  return material
}

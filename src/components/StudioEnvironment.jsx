import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry } from 'three'

// Capture radiance in linear HDR so the physical material can prefilter it by roughness.
function studioMap(gl) {
  const generator = new PMREMGenerator(gl)
  const studio = new Scene()
  const dome = new Mesh(new SphereGeometry(16, 48, 32), new ShaderMaterial({
    side: BackSide, depthWrite: false,
    vertexShader: `varying vec3 direction;
      void main(){ direction = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 direction;
      float panel(vec3 d, vec3 center, vec3 up, vec2 extent, float feather) {
        vec3 z = normalize(center), x = normalize(cross(up,z)), y = cross(z,x);
        float depth = dot(d,z);
        vec2 uv = vec2(dot(d,x),dot(d,y))/max(depth,0.001);
        vec2 edge = abs(uv) - extent;
        float sdf = length(max(edge,0.0)) + min(max(edge.x,edge.y),0.0);
        float scrim = mix(0.16,1.0,smoothstep(-1.0,0.68,uv.y/extent.y + 0.3*uv.x/extent.x));
        return scrim*(1.0-smoothstep(-feather,feather,sdf))*step(0.0,depth);
      }
      void main(){
        vec3 d=normalize(direction), up=vec3(0,1,0);
        float horizon = exp(-16.0*(d.y+0.38)*(d.y+0.38));
        vec3 light = vec3(0.0007) + vec3(0.10,0.12,0.145)*horizon*(0.55+0.45*d.z);
        light += vec3(2.6)*panel(d,vec3(-0.2,1.0,0.25),vec3(0,0,1),vec2(1.28,0.66),0.22);
        light += vec3(0.95,1.05,1.22)*panel(d,vec3(-1,0.14,0.36),up,vec2(0.60,1.26),0.24);
        light += vec3(3.7)*panel(d,vec3(0.9,0.0,0.7),vec3(0.18,1,0),vec2(0.14,1.35),0.045);
        light += vec3(2.6)*panel(d,vec3(-0.65,0,-0.9),up,vec2(0.24,1.30),0.08);
        light += vec3(4.0)*panel(d,vec3(0.7,0.2,-1),up,vec2(0.07,1.1),0.035);
        light += vec3(0.52)*panel(d,vec3(0.12,-1,-0.12),vec3(0,0,1),vec2(0.84,0.46),0.35);
        gl_FragColor=vec4(light,1.0);
      }`
  }))
  studio.add(dome)
  try {
    return generator.fromScene(studio, 0, 0.1, 50, { size: 256 })
  } finally {
    generator.dispose()
    dome.geometry.dispose()
    dome.material.dispose()
  }
}

export function StudioEnvironment() {
  const { gl, scene, invalidate } = useThree()
  useLayoutEffect(() => {
    const previous = scene.environment
    const target = studioMap(gl)
    scene.environment = target.texture
    invalidate()
    return () => { scene.environment = previous; target.dispose() }
  }, [gl, scene, invalidate])
  return null
}

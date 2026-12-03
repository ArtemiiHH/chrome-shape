import { noiseGLSL } from './noise.glsl'

export const deformationGLSL = /* glsl */ `
${noiseGLSL}
uniform float uTime, uAmplitude, uFrequency, uSecondary, uDetail, uWarp, uFold;
uniform vec4 uRipples[4];
uniform float uElapsed, uRippleStrength;
float ripples(vec3 n) {
  float sum = 0.0;
  for (int i=0; i<4; i++) {
    float age = uElapsed-uRipples[i].w;
    if (age < 0.0 || age > 2.0) continue;
    float distanceFromTouch = length(n-normalize(uRipples[i].xyz));
    float front = distanceFromTouch - age*1.12;
    float envelope = exp(-24.0*front*front-1.6*age);
    sum += cos(21.0*front)*envelope*smoothstep(0.0,0.12,age)*(1.0-smoothstep(1.6,2.0,age));
  }
  return uRippleStrength*tanh(sum);
}
vec3 sculpt(vec3 n) {
  float t = uTime;
  vec3 q = n;
  float twist = uWarp * (2.3*n.y + 0.7*n.x + 0.42*sin(t*0.49+n.z*2.0));
  float c = cos(twist), s = sin(twist);
  q.xz = mat2(c,-s,s,c)*n.xz;
  vec3 drift = vec3(0.22*sin(t*0.41), 0.18*cos(t*0.57), 0.21*sin(t*0.38));
  float macro = simplex3(q*uFrequency + drift + vec3(2.7,-0.6,1.3));
  float fine = simplex3(q*uDetail - drift + vec3(0.9,1.5,-1.7));
  float petals = q.x*(q.x*q.x-3.0*q.z*q.z);
  float crease = q.y + 0.60*q.x*q.z + 0.32*q.x - 0.26*q.z
                 + 0.24*macro + 0.12*sin(t*0.63+q.x*2.2);
  float current = 0.23*sin(3.1*q.y+2.4*q.z+t*1.37) * cos(2.6*q.x-t*0.81);
  float relief = uAmplitude*(0.69*petals + 0.68*macro + current) + uSecondary*fine
                 - uFold*exp(-9.0*crease*crease);
  float radius = 1.03 + 0.65*tanh(relief/0.65) + ripples(n);
  return n * radius * vec3(1.03,1.09,0.96);
}
`

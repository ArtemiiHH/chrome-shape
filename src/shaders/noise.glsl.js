// 3D simplex noise using a compact integer hash of the simplex lattice.
export const noiseGLSL = /* glsl */ `
uint latticeHash(ivec3 cell) {
  uvec3 k = uvec3(cell) * uvec3(1597334677u, 3812015801u, 2798796415u);
  uint h = k.x ^ k.y ^ k.z;
  h ^= h >> 16;
  h *= 2246822519u;
  return h ^ (h >> 13);
}
float corner(vec3 offset, ivec3 cell) {
  uint h = latticeHash(cell);
  vec3 gradient = vec3(float(h & 1023u), float((h >> 10) & 1023u),
                       float((h >> 20) & 1023u)) - 511.5;
  float w = max(0.6 - dot(offset, offset), 0.0);
  return w*w*w*w * dot(normalize(gradient), offset);
}
float simplex3(vec3 p) {
  vec3 cell = floor(p + dot(p, vec3(1.0/3.0)));
  vec3 a = p - cell + dot(cell, vec3(1.0/6.0));
  vec3 rank = step(a.yzx, a.xyz);
  vec3 i = min(rank, 1.0-rank.zxy);
  vec3 j = max(rank, 1.0-rank.zxy);
  return 38.0 * (corner(a, ivec3(cell)) +
    corner(a-i+1.0/6.0, ivec3(cell+i)) +
    corner(a-j+1.0/3.0, ivec3(cell+j)) +
    corner(a-0.5, ivec3(cell)+ivec3(1)));
}
`

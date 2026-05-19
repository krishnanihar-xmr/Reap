import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANE_WIDTH, PLANE_DEPTH } from '@/lib/geo';
import { getSimSeconds } from '@/state/sim-time-store';

/**
 * A thin procedural cloud veil drifting eastward above the continents. Uses
 * 2D value-noise fbm so there are no texture assets; very low opacity so it
 * reads as atmosphere, not weather. Drift is tied to sim time, so scrubbing
 * back winds the clouds backward — small but reinforces the time-travel feel.
 */
const VERTEX = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
varying vec3 vWorldPos;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  // Sample noise in world-space coords so the pattern is stable as the
  // camera/lighting changes around it.
  vec2 p = vec2(vWorldPos.x * 0.018, vWorldPos.z * 0.018);
  // Upper-level winds drift west-to-east; slow enough to be ambient.
  p.x -= uTime * 0.011;

  float n = fbm(p);
  float wisps = smoothstep(0.46, 0.78, n);

  // Edge fade so the cloud sheet doesn't reveal its rectangular boundary.
  float edgeFade =
    smoothstep(-100.0, -78.0, vWorldPos.x) *
    smoothstep(100.0, 78.0, vWorldPos.x) *
    smoothstep(-60.0, -46.0, vWorldPos.z) *
    smoothstep(60.0, 46.0, vWorldPos.z);

  vec3 col = vec3(0.86, 0.93, 0.97);
  float alpha = wisps * 0.085 * edgeFade;

  gl_FragColor = vec4(col, alpha);
}
`;

export function CloudLayer() {
  const material = useMemo(
    () => new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    material.uniforms.uTime.value = getSimSeconds(state.clock.elapsedTime);
  });

  // Clouds at y=2.5 — well above continents but well below pillar caps (~7.3),
  // so they pass behind the network arcs and don't obscure site glyphs.
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 2.5, 0]} renderOrder={-5} material={material}>
      <planeGeometry args={[PLANE_WIDTH, PLANE_DEPTH]} />
    </mesh>
  );
}
